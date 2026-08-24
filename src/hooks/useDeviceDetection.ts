import { useState, useEffect, useCallback } from 'react';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type Orientation = 'portrait' | 'landscape';

export interface DeviceInfo {
  deviceType: DeviceType;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isSmallMobile: boolean;
  isTouch: boolean;
  orientation: Orientation;
  width: number;
  height: number;
  pixelRatio: number;
  /** Responsive design helper classes tailored for the current device */
  layout: {
    sectionPadding: string;
    cardPadding: string;
    heroTitleSize: string;
    graduateNameSize: string;
    sectionTitleSize: string;
    quoteSize: string;
    badgeSize: string;
    buttonSize: string;
    gridGap: string;
    iconSize: string;
  };
}

const MOBILE_BREAKPOINT = 768;
const TABLET_BREAKPOINT = 1024;
const SMALL_MOBILE_BREAKPOINT = 400;

function computeDeviceInfo(manualOverride?: DeviceType | null): DeviceInfo {
  if (typeof window === 'undefined') {
    return {
      deviceType: 'desktop',
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isSmallMobile: false,
      isTouch: false,
      orientation: 'landscape',
      width: 1200,
      height: 800,
      pixelRatio: 1,
      layout: getLayoutPresets('desktop', false),
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  const isTouch =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    // @ts-ignore
    (navigator.msMaxTouchPoints && navigator.msMaxTouchPoints > 0);

  // Check user-agent heuristic as secondary verification
  const ua = navigator.userAgent.toLowerCase();
  const uaMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);

  let detectedType: DeviceType = 'desktop';
  if (width < MOBILE_BREAKPOINT || (uaMobile && width < TABLET_BREAKPOINT)) {
    detectedType = 'mobile';
  } else if (width < TABLET_BREAKPOINT) {
    detectedType = 'tablet';
  } else {
    detectedType = 'desktop';
  }

  const activeType = manualOverride || detectedType;
  const isMobile = activeType === 'mobile';
  const isTablet = activeType === 'tablet';
  const isDesktop = activeType === 'desktop';
  const isSmallMobile = isMobile && width < SMALL_MOBILE_BREAKPOINT;
  const orientation: Orientation = width < height ? 'portrait' : 'landscape';

  return {
    deviceType: activeType,
    isMobile,
    isTablet,
    isDesktop,
    isSmallMobile,
    isTouch,
    orientation,
    width,
    height,
    pixelRatio,
    layout: getLayoutPresets(activeType, isSmallMobile),
  };
}

function getLayoutPresets(device: DeviceType, isSmallMobile: boolean) {
  if (device === 'mobile') {
    return {
      sectionPadding: isSmallMobile ? 'py-10 px-2.5' : 'py-14 px-3.5',
      cardPadding: isSmallMobile ? 'p-3.5 sm:p-5' : 'p-4 sm:p-6',
      heroTitleSize: isSmallMobile ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl',
      graduateNameSize: isSmallMobile ? 'text-xl sm:text-3xl' : 'text-2xl sm:text-4xl',
      sectionTitleSize: isSmallMobile ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl',
      quoteSize: isSmallMobile ? 'text-sm' : 'text-base sm:text-lg',
      badgeSize: 'text-[10px] px-2.5 py-0.5',
      buttonSize: 'py-2.5 px-4 text-xs',
      gridGap: 'gap-3',
      iconSize: 'w-4 h-4',
    };
  }

  if (device === 'tablet') {
    return {
      sectionPadding: 'py-18 px-6',
      cardPadding: 'p-7 sm:p-9',
      heroTitleSize: 'text-4xl md:text-5xl',
      graduateNameSize: 'text-3xl md:text-4xl',
      sectionTitleSize: 'text-3xl md:text-4xl',
      quoteSize: 'text-lg',
      badgeSize: 'text-xs px-3.5 py-1',
      buttonSize: 'py-3 px-6 text-sm',
      gridGap: 'gap-4 md:gap-5',
      iconSize: 'w-5 h-5',
    };
  }

  // Desktop
  return {
    sectionPadding: 'py-24 px-8',
    cardPadding: 'p-8 md:p-12',
    heroTitleSize: 'text-4xl lg:text-6xl',
    graduateNameSize: 'text-3xl lg:text-5xl',
    sectionTitleSize: 'text-3xl lg:text-4xl',
    quoteSize: 'text-xl',
    badgeSize: 'text-xs px-4 py-1.5',
    buttonSize: 'py-3.5 px-8 text-sm',
    gridGap: 'gap-6',
    iconSize: 'w-5 h-5',
  };
}

export function useDeviceDetection() {
  const [overrideType, setOverrideType] = useState<DeviceType | null>(() => {
    if (typeof sessionStorage !== 'undefined') {
      return (sessionStorage.getItem('invitation_device_preview_mode') as DeviceType) || null;
    }
    return null;
  });

  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => computeDeviceInfo(overrideType));

  const updateDeviceInfo = useCallback(() => {
    setDeviceInfo(computeDeviceInfo(overrideType));
  }, [overrideType]);

  useEffect(() => {
    updateDeviceInfo();

    let resizeTimer: number;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(updateDeviceInfo, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Sync HTML document dataset for global CSS hooks
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-device', deviceInfo.deviceType);
      document.documentElement.setAttribute('data-touch', deviceInfo.isTouch ? 'true' : 'false');
      document.documentElement.setAttribute('data-orientation', deviceInfo.orientation);
    }

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [updateDeviceInfo, deviceInfo.deviceType, deviceInfo.isTouch, deviceInfo.orientation]);

  const setManualDeviceOverride = (type: DeviceType | null) => {
    setOverrideType(type);
    if (type) {
      sessionStorage.setItem('invitation_device_preview_mode', type);
    } else {
      sessionStorage.removeItem('invitation_device_preview_mode');
    }
  };

  return {
    ...deviceInfo,
    overrideType,
    setManualDeviceOverride,
  };
}
