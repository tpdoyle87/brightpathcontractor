import AdSenseAd from './AdSenseAd';

interface SidebarAdProps {
  slot: string;
  className?: string;
}

/**
 * Vertical AdSense component optimized for sidebar placement
 */
export default function SidebarAd({ slot, className = '' }: SidebarAdProps) {
  return (
    <div className={`mb-6 ${className}`}>
      <AdSenseAd
        slot={slot}
        format="vertical"
        className="min-h-[600px] w-full"
      />
    </div>
  );
}