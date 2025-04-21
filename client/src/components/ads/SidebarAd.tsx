import AdSenseCard from './AdSenseCard';

/**
 * SidebarAd - A specialized AdSense card for sidebar placements
 * 
 * This component is designed for vertical placement in sidebars
 * on pages like the contractor detail page or blog posts
 */
export default function SidebarAd() {
  return (
    <AdSenseCard
      slot="0987654321" // Replace with actual ad slot ID from AdSense
      className="w-full sticky top-4 mb-4"
      format="vertical"
      style={{
        minHeight: '400px',
      }}
    />
  );
}