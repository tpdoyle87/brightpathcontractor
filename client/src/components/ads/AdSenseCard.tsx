import { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

interface AdSenseCardProps {
  slot: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  className?: string;
  responsive?: boolean;
  style?: React.CSSProperties;
  layout?: 'in-article' | 'in-feed' | null;
}

/**
 * AdSenseCard - A component for displaying Google AdSense advertisements
 * 
 * @param slot - Your AdSense ad unit ID
 * @param format - Ad format (auto, rectangle, horizontal, vertical)
 * @param className - Additional CSS classes
 * @param responsive - Whether the ad should be responsive
 * @param style - Additional inline styles
 * @param layout - Special ad layouts (in-article, in-feed)
 */
export default function AdSenseCard({
  slot,
  format = 'auto',
  className,
  responsive = true,
  style,
  layout = null
}: AdSenseCardProps) {
  const adRef = useRef<HTMLDivElement>(null);
  const adLoaded = useRef(false);

  useEffect(() => {
    // Only load the ad once per component instance
    if (adLoaded.current) return;
    
    // Initialize adsbygoogle if not already initialized
    if (!window.adsbygoogle) {
      window.adsbygoogle = [];
    }
    
    try {
      // Push the ad to adsbygoogle for rendering
      window.adsbygoogle.push({});
      adLoaded.current = true;
      console.log('AdSense ad pushed for rendering');
    } catch (error) {
      console.error('Error rendering AdSense ad:', error);
    }
    
    return () => {
      // Cleanup if needed
      adLoaded.current = false;
    };
  }, []);

  return (
    <Card 
      className={cn(
        'overflow-hidden relative ad-container', 
        responsive ? 'w-full' : '',
        className
      )}
      style={style}
    >
      {/* Small "Ad" label for transparency */}
      <div className="absolute top-1 right-1 text-xs text-muted-foreground bg-background/80 px-1 rounded z-10">
        Ad
      </div>
      
      <div ref={adRef} className="w-full h-full">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', height: '100%', minHeight: '120px' }}
          data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" // Replace with your actual AdSense publisher ID
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive={responsive ? 'true' : 'false'}
          {...(layout && { 'data-ad-layout': layout })}
        />
      </div>
    </Card>
  );
}