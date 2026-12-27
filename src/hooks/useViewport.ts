import { useEffect, useState } from 'react';

interface ViewportInfo {
  width: number;
  height: number;
  isLandscape: boolean;
  isShortViewport: boolean;
}

function readViewport(): ViewportInfo {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 800,
      isLandscape: true,
      isShortViewport: false,
    };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    // Switch cleanly to side-by-side landscape mode whenever wider than tall on non-tiny widths
    isLandscape: width > height && width >= 480,
    isShortViewport: height <= 500,
  };
}

export function useViewport(): ViewportInfo {
  const [info, setInfo] = useState<ViewportInfo>(readViewport);

  useEffect(() => {
    const handleResize = () => {
      setInfo(readViewport());
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return info;
}
