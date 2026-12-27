import { useState, useEffect } from 'react';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type ViewOverride = 'auto' | DeviceType;

export function useDeviceView() {
  const [windowWidth, setWindowWidth] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth || document.documentElement.clientWidth || 1200;
    }
    return 1200;
  });

  const [override, setOverride] = useState<ViewOverride>('auto');

  useEffect(() => {
    const updateWidth = () => {
      const currentWidth = window.innerWidth || document.documentElement.clientWidth;
      setWindowWidth(currentWidth);
    };

    // Initial check
    updateWidth();

    // Resize listener on window
    window.addEventListener('resize', updateWidth);

    // Also observe documentElement size changes (handles iframe and DevTools mode resizing)
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => {
        updateWidth();
      });
      resizeObserver.observe(document.body);
    }

    // Media query listeners for instant browser responsive transition
    const mqlMobile = window.matchMedia('(max-width: 767px)');
    const mqlTablet = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');
    const mqlDesktop = window.matchMedia('(min-width: 1024px)');

    const handleMql = () => updateWidth();
    mqlMobile.addEventListener?.('change', handleMql);
    mqlTablet.addEventListener?.('change', handleMql);
    mqlDesktop.addEventListener?.('change', handleMql);

    return () => {
      window.removeEventListener('resize', updateWidth);
      if (resizeObserver) resizeObserver.disconnect();
      mqlMobile.removeEventListener?.('change', handleMql);
      mqlTablet.removeEventListener?.('change', handleMql);
      mqlDesktop.removeEventListener?.('change', handleMql);
    };
  }, []);

  const handleSetOverride = (newOverride: ViewOverride) => {
    setOverride(newOverride);
  };

  // Determine actual responsive device type
  const detectedDevice: DeviceType =
    windowWidth < 768 ? 'mobile' : windowWidth < 1024 ? 'tablet' : 'desktop';

  // Effective device type based on override or auto-detection
  const effectiveDevice: DeviceType =
    override === 'auto' ? detectedDevice : override;

  return {
    device: effectiveDevice,
    detectedDevice,
    override,
    setOverride: handleSetOverride,
    isMobile: effectiveDevice === 'mobile',
    isTablet: effectiveDevice === 'tablet',
    isDesktop: effectiveDevice === 'desktop',
    isAuto: override === 'auto',
    windowWidth,
  };
}
