import AdSenseCard from './AdSenseCard';

/**
 * HomepageAd - A specialized AdSense card for the homepage
 * 
 * This component is designed to be placed within homepage sections,
 * such as below the popular categories or how it works sections
 */
export default function HomepageAd() {
  return (
    <div className="container mx-auto py-6">
      <AdSenseCard
        slot="1357924680" // Replace with actual ad slot ID from AdSense
        className="w-full mx-auto max-w-[728px]"
        format="horizontal"
        style={{
          minHeight: '90px',
        }}
      />
    </div>
  );
}