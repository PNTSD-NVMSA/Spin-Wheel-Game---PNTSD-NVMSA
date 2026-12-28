export type OfficeId = 'PSD' | 'TSD' | 'PNTSD';

export type CategoryId =
  | 'question'
  | 'challenge'
  | 'sentence'
  | 'idea'
  | 'second_chance'
  | 'prize';

export type ChallengeCategoryId = Exclude<CategoryId, 'second_chance' | 'prize'>;

export interface WheelCategory {
  id: CategoryId;
  titleAr: string;
  labelLines: [string, string];
  titleEn: string;
  color: string;
  gradientStart: string;
  gradientEnd: string;
  textColor: string;
  accentBg: string;
  accentText: string;
  instructionAr: string;
  shortDescAr: string;
}

export interface ChallengeItem {
  id: string;
  office: OfficeId;
  category: ChallengeCategoryId;
  title: string;
  description: string;
  participantPrompt: string;
  answer?: string;
  evaluationCriteria?: string;
  sampleAnswer?: string;
  isSample: boolean;
}

export interface SecondChanceOption {
  id: string;
  actionType: 'spin_again' | 'retry_previous' | 'random_challenge' | 'choose_office';
  title: string;
  description: string;
  buttonLabel: string;
}

export interface PrizeOutcome {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  organizerNote: string;
}

export type GameScreen = 'WELCOME' | 'PLAYING' | 'SUMMARY';

export type SpinResultPayload =
  | {
      kind: 'challenge';
      category: WheelCategory;
      challenge: ChallengeItem;
      isEmptyFallback?: false;
    }
  | {
      kind: 'empty_fallback';
      category: WheelCategory;
      officePool: OfficeId[];
      isEmptyFallback: true;
    }
  | {
      kind: 'second_chance';
      category: WheelCategory;
      option: SecondChanceOption;
      canRetryPrevious: boolean;
    }
  | {
      kind: 'prize';
      category: WheelCategory;
      prize: PrizeOutcome;
    };

export interface SpinHistoryEntry {
  round: number;
  categoryId: CategoryId;
  categoryTitle: string;
  office?: OfficeId;
  challengeId?: string;
  title: string;
  timestamp: number;
}
