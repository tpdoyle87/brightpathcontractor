import AdSenseAd from './AdSenseAd';

interface BannerAdProps {
  slot: string;
  className?: string;
  position?: 'top' | 'bottom' | 'middle';
}

/**
 * Banner ad component optimized for placement at the top, middle or bottom of pages
 */
export default function BannerAd({ 
  slot, 
  className = '', 
  position = 'top' 
}: BannerAdProps) {
  // Customize styling based on position
  const containerClasses = {
    top: 'mb-8',
    middle: 'my-12',
    bottom: 'mt-12 mb-6'
  };

  return (
    <div className={`${containerClasses[position]} ${className}`}>
      <div className="text-xs text-gray-500 mb-1 text-center">Advertisement</div>
      <AdSenseAd
        slot={slot}
        format="horizontal"
        className="min-h-[90px] w-full"
      />
    </div>
  );
}