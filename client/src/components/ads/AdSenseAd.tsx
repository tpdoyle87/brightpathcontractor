import { useEffect, useRef } from 'react';

interface AdSenseAdProps {
  slot: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'vertical' | 'horizontal';
  responsive?: boolean;
  style?: React.CSSProperties;
  className?: string;
  layout?: 'in-article' | 'in-feed';
}

/**
 * Reusable Google AdSense component that can be placed anywhere in the application
 * 
 * @param slot - The AdSense ad slot ID
 * @param format - Ad format (default: 'auto')
 * @param responsive - Whether the ad should be responsive (default: true)
 * @param style - Additional styles for the ad container
 * @param className - Additional classes for the ad container
 * @param layout - Special layout for specific ad placements (in-article, in-feed)
 */
export default function AdSenseAd({
  slot,
  format = 'auto',
  responsive = true,
  style = {},
  className = '',
  layout
}: AdSenseAdProps) {
  const adRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Only execute if window.adsbygoogle is available
    if (adRef.current && (window as any).adsbygoogle) {
      try {
        // Push the ad to Google AdSense
        (window as any).adsbygoogle.push({});
      } catch (error) {
        console.error('AdSense error:', error);
      }
    }
  }, []);

  // Base ad attributes
  const adAttributes: any = {
    className: `adsbygoogle ${className}`,
    style: { display: 'block', ...style },
    'data-ad-client': import.meta.env.VITE_GOOGLE_ADSENSE_ID, // Use the AdSense ID from environment
    'data-ad-slot': slot,
  };

  // Add responsive attribute if needed
  if (responsive) {
    adAttributes['data-ad-format'] = format;
    adAttributes['data-full-width-responsive'] = 'true';
  }

  // Add special layout attributes if specified
  if (layout === 'in-article') {
    adAttributes['data-ad-layout'] = 'in-article';
    adAttributes['data-ad-format'] = 'fluid';
  } else if (layout === 'in-feed') {
    adAttributes['data-ad-layout-key'] = '-fb+5w+4e-db+86';
    adAttributes['data-ad-format'] = 'fluid';
  }

  // Use a div instead of ins to avoid ad placement issues
  return <div ref={adRef} {...adAttributes}></div>;
}