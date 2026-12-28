import { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut, RotateCw, Volume2, VolumeX } from 'lucide-react';
import {
  getCategoryById,
  OFFICES,
  SLICE_COUNT,
  WHEEL_CATEGORIES,
} from './data/categories';
import {
  getAllChallenges,
  getChallengesForCategory,
  getChallengesForOffice,
  PRIZE_OUTCOMES,
  SAMPLE_CHALLENGES_BY_OFFICE,
  SECOND_CHANCE_OPTIONS,
} from './data/challenges';
import type {
  ChallengeCategoryId,
  ChallengeItem,
  GameScreen,
  OfficeId,
  SpinHistoryEntry,
  SpinResultPayload,
} from './types/game';
import {
  computeTargetRotation,
  easeWheelDecelerate,
  getPegCrossingIndex,
  getSliceIndexAtRotation,
} from './utils/wheelMath';
import { soundEngine } from './utils/sound';
import {
  loadPersistedValue,
  readSyncFallback,
  savePersistedValue,
  STORAGE_KEYS,
  type PersistedChallengeBank,
  type PersistedPreferences,
  type PersistedSession,
} from './utils/storage';
import { useViewport } from './hooks/useViewport';
import { WheelSVG } from './components/WheelSVG';
import { NvmsaLogo } from './components/NvmsaLogo';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChallengeModal } from './components/ChallengeModal';
import { SessionSummary } from './components/SessionSummary';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { NetworkStatusBadge } from './components/NetworkStatusBadge';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SWUpdateToast } from './components/SWUpdateToast';

const REVEAL_DELAY_MS = 520;
const MAX_PRIZE_PER_SESSION = 1;
const MAX_SECOND_CHANCE_PER_SESSION = 2;
const CHALLENGE_BANK_VERSION = 'nvmsa-day-2026-v1';

export default function App() {
  const { isLandscape, isShortViewport } = useViewport();

  const [screen, setScreen] = useState<GameScreen>('WELCOME');
  const [rotation, setRotation] = useState<number>(0);
  const [flapperAngle, setFlapperAngle] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [highlightSliceIndex, setHighlightSliceIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState<boolean>(() => {
    const prefs = readSyncFallback<PersistedPreferences>(STORAGE_KEYS.PREFERENCES);
    const initialMuted = prefs?.muted ?? false;
    soundEngine.setMuted(initialMuted);
    return initialMuted;
  });

  const [activeResult, setActiveResult] = useState<SpinResultPayload | null>(null);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  // Session progression tracking (hydrated from IndexedDB on mount)
  const [usedChallengeIds, setUsedChallengeIds] = useState<string[]>([]);
  const [history, setHistory] = useState<SpinHistoryEntry[]>([]);
  const [lastChallenge, setLastChallenge] = useState<ChallengeItem | null>(null);
  const [storageReady, setStorageReady] = useState<boolean>(false);

  // Refs for smooth animation loop without stale closures
  const rotationRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const flapperAngleRef = useRef<number>(0);
  const lastPegRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);
  const historyRef = useRef<SpinHistoryEntry[]>([]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  // Hydrate persisted preferences & active session from IndexedDB and snapshot local challenge bank
  useEffect(() => {
    let active = true;

    async function hydrateAndSeedOfflineStore() {
      const [savedPrefs, savedSession] = await Promise.all([
        loadPersistedValue<PersistedPreferences>(STORAGE_KEYS.PREFERENCES),
        loadPersistedValue<PersistedSession>(STORAGE_KEYS.SESSION),
      ]);

      if (!active) return;

      if (savedPrefs && typeof savedPrefs.muted === 'boolean') {
        setMuted(savedPrefs.muted);
        soundEngine.setMuted(savedPrefs.muted);
      }

      if (savedSession) {
        if (
          savedSession.screen === 'WELCOME' ||
          savedSession.screen === 'PLAYING' ||
          savedSession.screen === 'SUMMARY'
        ) {
          setScreen(savedSession.screen);
        }
        if (typeof savedSession.rotation === 'number' && Number.isFinite(savedSession.rotation)) {
          rotationRef.current = savedSession.rotation;
          setRotation(savedSession.rotation);
        }
        if (Array.isArray(savedSession.usedChallengeIds)) {
          setUsedChallengeIds(savedSession.usedChallengeIds);
        }
        if (Array.isArray(savedSession.history)) {
          historyRef.current = savedSession.history;
          setHistory(savedSession.history);
        }
        if (savedSession.lastChallenge) {
          setLastChallenge(savedSession.lastChallenge);
        }
      }

      // Store local snapshot of official challenge bank inside IndexedDB for offline durability
      const bankSnapshot: PersistedChallengeBank = {
        version: CHALLENGE_BANK_VERSION,
        challengesByOffice: SAMPLE_CHALLENGES_BY_OFFICE,
        secondChanceOptions: SECOND_CHANCE_OPTIONS,
        prizeOutcomes: PRIZE_OUTCOMES,
        updatedAt: Date.now(),
      };
      await savePersistedValue(STORAGE_KEYS.CHALLENGE_BANK, bankSnapshot);

      if (active) {
        setStorageReady(true);
      }
    }

    void hydrateAndSeedOfflineStore();

    return () => {
      active = false;
    };
  }, []);

  // Persist sound preference automatically whenever toggled
  useEffect(() => {
    if (!storageReady) return;
    void savePersistedValue<PersistedPreferences>(STORAGE_KEYS.PREFERENCES, {
      muted,
      updatedAt: Date.now(),
    });
  }, [muted, storageReady]);

  // Persist settled session state (never mid-spin) so refresh/reopen offline resumes cleanly
  useEffect(() => {
    if (!storageReady || isSpinning) return;
    void savePersistedValue<PersistedSession>(STORAGE_KEYS.SESSION, {
      screen,
      rotation: rotationRef.current,
      usedChallengeIds,
      history,
      lastChallenge,
      updatedAt: Date.now(),
    });
  }, [history, isSpinning, lastChallenge, rotation, screen, storageReady, usedChallengeIds]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
    };
  }, []);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  /**
   * Selects a challenge while avoiding repeats in the current session and
   * randomly balancing across offices (PSD, TSD, PNTSD) with eligible items.
   */
  const pickChallengeForCategory = useCallback(
    (categoryId: ChallengeCategoryId): ChallengeItem | null => {
      const pool = getChallengesForCategory(categoryId);
      if (pool.length === 0) return null;

      let eligible = pool.filter((item) => !usedChallengeIds.includes(item.id));
      let resetCategoryUsed = false;

      if (eligible.length === 0) {
        // Gracefully recycle only this category's items once all were played
        eligible = pool;
        resetCategoryUsed = true;
      }

      // Randomize office fairly among offices that have eligible challenges
      const officesWithItems = Array.from(
        new Set(eligible.map((item) => item.office))
      );
      const chosenOffice: OfficeId =
        officesWithItems[Math.floor(Math.random() * officesWithItems.length)];
      const officePool = eligible.filter((item) => item.office === chosenOffice);
      const chosen =
        officePool[Math.floor(Math.random() * officePool.length)];

      setUsedChallengeIds((prev) => {
        if (resetCategoryUsed) {
          const otherIds = prev.filter(
            (id) => !pool.some((item) => item.id === id)
          );
          return [...otherIds, chosen.id];
        }
        return [...prev, chosen.id];
      });

      setLastChallenge(chosen);
      return chosen;
    },
    [usedChallengeIds]
  );

  const buildResultForSlice = useCallback(
    (sliceIndex: number): SpinResultPayload => {
      const category = WHEEL_CATEGORIES[sliceIndex];

      if (category.id === 'prize') {
        const prize =
          PRIZE_OUTCOMES[Math.floor(Math.random() * PRIZE_OUTCOMES.length)];
        return { kind: 'prize', category, prize };
      }

      if (category.id === 'second_chance') {
        const availableOptions = lastChallenge
          ? SECOND_CHANCE_OPTIONS
          : SECOND_CHANCE_OPTIONS.filter(
              (opt) => opt.actionType !== 'retry_previous'
            );
        const option =
          availableOptions[Math.floor(Math.random() * availableOptions.length)];
        return {
          kind: 'second_chance',
          category,
          option,
          canRetryPrevious: Boolean(lastChallenge),
        };
      }

      const challenge = pickChallengeForCategory(category.id);
      if (!challenge) {
        return {
          kind: 'empty_fallback',
          category,
          officePool: [...OFFICES],
          isEmptyFallback: true,
        };
      }

      return { kind: 'challenge', category, challenge };
    },
    [lastChallenge, pickChallengeForCategory]
  );

  const recordHistory = useCallback((result: SpinResultPayload) => {
    setHistory((prev) => {
      const round = prev.length + 1;
      let title = result.category.titleAr;
      let office: OfficeId | undefined;
      let challengeId: string | undefined;

      if (result.kind === 'challenge') {
        title = result.challenge.title;
        office = result.challenge.office;
        challengeId = result.challenge.id;
      } else if (result.kind === 'second_chance') {
        title = result.option.title;
      } else if (result.kind === 'prize') {
        title = result.prize.title;
      }

      const next: SpinHistoryEntry[] = [
        ...prev,
        {
          round,
          categoryId: result.category.id,
          categoryTitle: result.category.titleAr,
          office,
          challengeId,
          title,
          timestamp: Date.now(),
        },
      ];
      historyRef.current = next;
      return next;
    });
  }, []);

  /**
   * Core physics spin trigger: realistic acceleration, multi-turn coasting,
   * tactile peg ticks & red flapper deflection, session cap enforcement
   * (max 1 prize, max 2 second chance), and guaranteed pointer accuracy.
   */
  const startSpin = useCallback(() => {
    if (isSpinning) return;

    soundEngine.unlock();
    clearTimers();
    setShowConfetti(false);
    setActiveResult(null);
    setHighlightSliceIndex(null);
    setIsSpinning(true);

    // Enforce per-session category caps using up-to-date history ref
    const currentHistory = historyRef.current;
    const prizeCount = currentHistory.filter(
      (entry) => entry.categoryId === 'prize'
    ).length;
    const secondChanceCount = currentHistory.filter(
      (entry) => entry.categoryId === 'second_chance'
    ).length;

    const eligibleSliceIndices = WHEEL_CATEGORIES.map((cat, idx) => ({
      id: cat.id,
      idx,
    }))
      .filter(({ id }) => {
        if (id === 'prize' && prizeCount >= MAX_PRIZE_PER_SESSION) {
          return false;
        }
        if (
          id === 'second_chance' &&
          secondChanceCount >= MAX_SECOND_CHANCE_PER_SESSION
        ) {
          return false;
        }
        return true;
      })
      .map(({ idx }) => idx);

    const startRotation = rotationRef.current;
    const pool =
      eligibleSliceIndices.length > 0
        ? eligibleSliceIndices
        : Array.from({ length: SLICE_COUNT }, (_, i) => i);
    const randomTargetSlice = pool[Math.floor(Math.random() * pool.length)];
    const { targetRotation } = computeTargetRotation(
      startRotation,
      randomTargetSlice,
      5,
      8
    );

    const totalDelta = targetRotation - startRotation;
    const durationMs = 4500 + Math.random() * 900;
    const startTime = performance.now();
    lastPegRef.current = getPegCrossingIndex(startRotation, 6);

    const animate = (now: number) => {
      if (!isMountedRef.current) return;

      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeWheelDecelerate(progress);
      const currentRot = startRotation + totalDelta * eased;

      rotationRef.current = currentRot;
      setRotation(currentRot);

      // Physical peg collision detection & red flapper deflection
      const currentPeg = getPegCrossingIndex(currentRot, 6);
      if (currentPeg !== lastPegRef.current) {
        lastPegRef.current = currentPeg;
        const speedFactor = Math.max(0.15, 1 - progress);
        flapperAngleRef.current = -22 * (0.45 + 0.55 * speedFactor);
        setFlapperAngle(flapperAngleRef.current);
        soundEngine.playTick(speedFactor);
      } else if (Math.abs(flapperAngleRef.current) > 0.25) {
        flapperAngleRef.current *= 0.82;
        setFlapperAngle(flapperAngleRef.current);
      } else if (flapperAngleRef.current !== 0) {
        flapperAngleRef.current = 0;
        setFlapperAngle(0);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      // Spin finished — lock exact rotation and derive slice strictly from final angle
      rafRef.current = null;
      rotationRef.current = targetRotation;
      setRotation(targetRotation);
      flapperAngleRef.current = 0;
      setFlapperAngle(0);

      const finalSliceIndex = getSliceIndexAtRotation(targetRotation);
      setHighlightSliceIndex(finalSliceIndex);

      const result = buildResultForSlice(finalSliceIndex);
      recordHistory(result);

      if (result.kind === 'prize') {
        soundEngine.playPrizeFanfare();
        setShowConfetti(true);
      } else if (result.kind === 'second_chance') {
        soundEngine.playSecondChance();
      } else {
        soundEngine.playReveal();
      }

      revealTimerRef.current = window.setTimeout(() => {
        if (!isMountedRef.current) return;
        setIsSpinning(false);
        setActiveResult(result);
      }, REVEAL_DELAY_MS);
    };

    rafRef.current = requestAnimationFrame(animate);
  }, [buildResultForSlice, clearTimers, isSpinning, recordHistory]);

  const handleCloseModalAndSpinReady = useCallback(() => {
    setActiveResult(null);
    setShowConfetti(false);
    setHighlightSliceIndex(null);
  }, []);

  const handleSecondChanceAction = useCallback(
    (
      actionType: 'spin_again' | 'retry_previous' | 'random_challenge' | 'choose_office',
      optionId?: string
    ) => {
      setShowConfetti(false);

      if (actionType === 'spin_again') {
        setActiveResult(null);
        setHighlightSliceIndex(null);
        window.setTimeout(() => {
          startSpin();
        }, 120);
        return;
      }

      if (actionType === 'retry_previous' && lastChallenge) {
        const category = getCategoryById(lastChallenge.category);
        setActiveResult({
          kind: 'challenge',
          category,
          challenge: lastChallenge,
        });
        soundEngine.playReveal();
        return;
      }

      // Swap ("تبديل") draws another challenge from the same category when available
      if (optionId === 'sc-6' && lastChallenge) {
        const sameCatPool = getChallengesForCategory(lastChallenge.category).filter(
          (item) => item.id !== lastChallenge.id
        );
        const unusedSameCat = sameCatPool.filter(
          (item) => !usedChallengeIds.includes(item.id)
        );
        const pool = unusedSameCat.length > 0 ? unusedSameCat : sameCatPool;
        if (pool.length > 0) {
          const chosen = pool[Math.floor(Math.random() * pool.length)];
          const category = getCategoryById(chosen.category);
          setUsedChallengeIds((prev) =>
            unusedSameCat.length > 0 ? [...prev, chosen.id] : [...prev]
          );
          setLastChallenge(chosen);
          const swapResult: SpinResultPayload = {
            kind: 'challenge',
            category,
            challenge: chosen,
          };
          recordHistory(swapResult);
          setActiveResult(swapResult);
          soundEngine.playReveal();
          return;
        }
      }

      // random_challenge fallback or direct pick
      const all = getAllChallenges();
      if (all.length === 0) {
        handleCloseModalAndSpinReady();
        return;
      }
      const unused = all.filter((item) => !usedChallengeIds.includes(item.id));
      const pool = unused.length > 0 ? unused : all;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const category = getCategoryById(chosen.category);

      setUsedChallengeIds((prev) =>
        unused.length > 0 ? [...prev, chosen.id] : [chosen.id]
      );
      setLastChallenge(chosen);
      const bonusResult: SpinResultPayload = {
        kind: 'challenge',
        category,
        challenge: chosen,
      };
      recordHistory(bonusResult);
      setActiveResult(bonusResult);
      soundEngine.playReveal();
    },
    [
      handleCloseModalAndSpinReady,
      lastChallenge,
      recordHistory,
      startSpin,
      usedChallengeIds,
    ]
  );

  const handleChooseOfficeChallenge = useCallback(
    (office: OfficeId) => {
      setShowConfetti(false);
      const officePool = getChallengesForOffice(office);
      if (officePool.length === 0) {
        handleCloseModalAndSpinReady();
        return;
      }
      const unused = officePool.filter(
        (item) => !usedChallengeIds.includes(item.id)
      );
      const eligible = unused.length > 0 ? unused : officePool;
      const chosen = eligible[Math.floor(Math.random() * eligible.length)];
      const category = getCategoryById(chosen.category);

      setUsedChallengeIds((prev) =>
        unused.length > 0 ? [...prev, chosen.id] : [...prev]
      );
      setLastChallenge(chosen);
      const chosenResult: SpinResultPayload = {
        kind: 'challenge',
        category,
        challenge: chosen,
      };
      recordHistory(chosenResult);
      setActiveResult(chosenResult);
      soundEngine.playReveal();
    },
    [handleCloseModalAndSpinReady, recordHistory, usedChallengeIds]
  );

  const handleStartGame = useCallback(() => {
    soundEngine.unlock();
    setScreen('PLAYING');
  }, []);

  const handleEndGame = useCallback(() => {
    clearTimers();
    setIsSpinning(false);
    setActiveResult(null);
    setShowConfetti(false);
    setScreen('SUMMARY');
  }, [clearTimers]);

  const handleRestartSession = useCallback(() => {
    clearTimers();
    setIsSpinning(false);
    setActiveResult(null);
    setShowConfetti(false);
    setHighlightSliceIndex(null);
    historyRef.current = [];
    setHistory([]);
    setUsedChallengeIds([]);
    setLastChallenge(null);
    setScreen('PLAYING');
  }, [clearTimers]);

  const handleGoHome = useCallback(() => {
    clearTimers();
    setIsSpinning(false);
    setActiveResult(null);
    setShowConfetti(false);
    setHighlightSliceIndex(null);
    setScreen('WELCOME');
  }, [clearTimers]);

  // Dynamic responsive wheel dimension strictly respecting BOTH viewport width and height
  const wheelSize = isLandscape
    ? isShortViewport
      ? 'min(calc(100dvh - 68px), 46vw, 420px)'
      : 'min(calc(100dvh - 96px), 49vw, 540px)'
    : 'min(calc(100vw - 24px), calc(100dvh - 208px), 480px)';

  if (screen === 'WELCOME') {
    return (
      <>
        <WelcomeScreen
          onStart={handleStartGame}
          muted={muted}
          onToggleMute={handleToggleMute}
          isLandscape={isLandscape}
          isShortViewport={isShortViewport}
        />
        <NetworkStatusBadge />
        <SWUpdateToast isBusy={false} />
      </>
    );
  }

  if (screen === 'SUMMARY') {
    return (
      <>
        <SessionSummary
          history={history}
          onPlayAgain={handleRestartSession}
          onGoHome={handleGoHome}
        />
        <NetworkStatusBadge />
        <SWUpdateToast isBusy={false} />
      </>
    );
  }

  const lastEntry = history.length > 0 ? history[history.length - 1] : null;
  const activeSliceCategory =
    highlightSliceIndex !== null ? WHEEL_CATEGORIES[highlightSliceIndex] : null;

  return (
    <div className="stage-backdrop relative flex min-h-[100dvh] w-full flex-col overflow-x-hidden">
      {/* Compact Event HUD Top Bar with NVMSA logo (<= 15% height even on short mobile screens) */}
      <header
        className={`flex w-full shrink-0 items-center justify-between gap-3 px-4 sm:px-6 ${
          isShortViewport ? 'h-12 py-1' : 'h-16 py-2'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={handleGoHome}
            aria-label="العودة للشاشة الرئيسية"
            className="flex shrink-0 items-center gap-2 rounded-xl transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C]"
          >
            <NvmsaLogo heightClass={isShortViewport ? 'h-8' : 'h-10 sm:h-11'} />
          </button>
          <span aria-hidden="true" className="hidden text-[#D7D6EB] sm:inline">
            |
          </span>
          <span className="hidden font-display text-sm font-bold text-[#52509C] whitespace-nowrap sm:inline">
            عجلة التحديات
          </span>
          <span aria-hidden="true" className="hidden text-[#D7D6EB] md:inline">
            ·
          </span>
          <span className="hidden text-xs font-semibold text-[#65639E] tabular-nums whitespace-nowrap md:inline">
            الجولة {history.length + (isSpinning ? 0 : 1)}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={handleToggleMute}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#52509C] shadow-sm ring-1 ring-[#D7D6EB] transition hover:bg-[#EFEEF8] hover:text-[#413F82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C]"
            aria-label={muted ? 'تفعيل الصوت' : 'كتم الصوت'}
            title={muted ? 'تفعيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={handleEndGame}
            disabled={isSpinning}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#52509C] shadow-sm ring-1 ring-[#D7D6EB] transition hover:bg-[#EFEEF8] hover:text-[#413F82] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap sm:px-4 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>إنهاء</span>
          </button>
        </div>
      </header>

      {/* Main Playable Stage — Intelligently adapts to Portrait vs Landscape */}
      <main
        className={`mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-3 pb-3 sm:px-6 ${
          isLandscape
            ? 'flex-row gap-6 lg:gap-12'
            : 'flex-col justify-between gap-2 pb-5 pt-1 sm:justify-center sm:gap-5'
        }`}
      >
        {/* Dominant Physical Wheel Anchor (original colorful wheel unchanged) */}
        <section
          aria-label="العجلة الدوارة"
          className={`flex shrink-0 items-center justify-center ${
            isLandscape ? 'flex-1 justify-center' : 'w-full'
          }`}
        >
          <div
            className="aspect-square flex items-center justify-center"
            style={{
              width: wheelSize,
              minWidth: isShortViewport ? '220px' : '248px',
            }}
          >
            <WheelSVG
              rotation={rotation}
              flapperAngle={flapperAngle}
              isSpinning={isSpinning}
              highlightSliceIndex={highlightSliceIndex}
              onHubClick={startSpin}
              interactive={!isSpinning}
              showStand={!isShortViewport}
              className="h-full w-full"
            />
          </div>
        </section>

        {/* Controls & Guidance Panel */}
        <section
          className={`flex flex-col ${
            isLandscape
              ? 'w-[42%] max-w-md shrink-0 items-start text-right'
              : 'w-full max-w-md items-center text-center'
          }`}
        >
          {/* Status line / concise instruction */}
          <div className={isLandscape ? 'mb-3' : 'mb-2'}>
            {isLandscape && !isShortViewport && (
              <p className="mb-1 text-xs font-semibold text-[#65639E]">
                MedSIN-NVMSA · PSD / TSD / PNTSD
              </p>
            )}
            <h2
              className={`font-display font-extrabold text-[#1F1E38] ${
                isShortViewport
                  ? 'text-lg'
                  : isLandscape
                    ? 'text-2xl lg:text-3xl'
                    : 'text-lg sm:text-xl'
              }`}
            >
              {isSpinning
                ? activeSliceCategory
                  ? `توقّفت عند: ${activeSliceCategory.titleAr}`
                  : 'العجلة تدور الآن...'
                : 'اضغط لتدوير العجلة'}
            </h2>
            <p
              className={`mt-1 text-[#4B4970] ${
                isShortViewport ? 'text-xs' : 'text-xs sm:text-sm'
              }`}
            >
              {isSpinning
                ? 'ترقّب المؤشر الأحمر لمعرفة التحدي القادم.'
                : 'أدِر العجلة أو اضغط على منتصفها لاكتشاف تحدّيك القادم.'}
            </p>
          </div>

          {/* Primary SPIN Button styled in NVMSA brand purple */}
          <button
            type="button"
            onClick={startSpin}
            disabled={isSpinning}
            className={`inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#52509C] font-display font-extrabold text-white shadow-[0_12px_26px_rgba(82,80,156,0.34)] transition duration-150 hover:bg-[#413F82] active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-[#A6A4CE] disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52509C] ${
              isShortViewport
                ? 'min-h-[48px] w-full max-w-[260px] px-6 py-2.5 text-base'
                : 'min-h-[54px] w-full max-w-xs px-8 py-3.5 text-lg'
            }`}
          >
            <RotateCw
              className={`h-5 w-5 ${isSpinning ? 'animate-spin' : ''}`}
            />
            <span>{isSpinning ? 'جارٍ التدوير...' : 'أدِر العجلة'}</span>
          </button>

          {/* Compact category color legend matching the colorful wheel slices */}
          {isLandscape && !isShortViewport && (
            <div className="mt-6 w-full border-t border-[#D7D6EB] pt-4">
              <div className="mb-2 text-xs font-bold text-[#65639E]">
                فئات العجلة
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-semibold text-[#3C3A5C] sm:text-sm">
                {WHEEL_CATEGORIES.map((cat) => (
                  <div key={cat.id} className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{cat.titleAr}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subtle last spin line on portrait or short landscape */}
          {lastEntry && !isSpinning && (
            <p className="mt-3 max-w-full truncate text-xs text-[#65639E]">
              آخر نتيجة: <span className="font-bold text-[#52509C]">{lastEntry.categoryTitle}</span>
              {lastEntry.office ? ` · ${lastEntry.office}` : ''}
            </p>
          )}
        </section>
      </main>

      {/* Prize Confetti Effect */}
      <ConfettiCanvas active={showConfetti} />

      {/* Category Result / Challenge Modal */}
      {activeResult && (
        <ChallengeModal
          key={
            activeResult.kind === 'challenge'
              ? activeResult.challenge.id
              : activeResult.kind === 'second_chance'
                ? activeResult.option.id
                : activeResult.kind === 'prize'
                  ? activeResult.prize.id
                  : 'empty'
          }
          result={activeResult}
          onSpinAgain={handleCloseModalAndSpinReady}
          onEndGame={handleEndGame}
          onSecondChanceAction={handleSecondChanceAction}
          onChooseOfficeChallenge={handleChooseOfficeChallenge}
        />
      )}

      {/* Subtle Live Network Connectivity Badge & Safe SW Updater */}
      <NetworkStatusBadge />
      <SWUpdateToast isBusy={isSpinning} />
    </div>
  );
}
