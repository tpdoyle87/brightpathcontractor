import AdSenseCard from './AdSenseCard';

/**
 * ContractorListingAd - A specialized AdSense card designed to blend
 * with contractor listings in search results
 * 
 * This component can be inserted every N results in search listings
 */
export default function ContractorListingAd() {
  return (
    <AdSenseCard
      slot="1234567890" // Replace with actual ad slot ID from AdSense
      className="h-full min-h-[240px] contractor-listing-ad"
      format="rectangle"
      layout="in-feed"
      style={{
        // Match the contractor card styling
        padding: 0,
        margin: '1rem 0',
      }}
    />
  );
}