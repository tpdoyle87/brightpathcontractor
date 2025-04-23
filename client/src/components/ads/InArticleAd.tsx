import AdSenseAd from './AdSenseAd';

interface InArticleAdProps {
  slot: string;
  className?: string;
}

/**
 * Special AdSense component optimized for placement within article content
 * Should be placed between paragraphs in blog posts
 */
export default function InArticleAd({ slot, className = '' }: InArticleAdProps) {
  return (
    <div className={`my-8 ${className}`}>
      <div className="text-xs text-gray-500 mb-1 text-center">Advertisement</div>
      <AdSenseAd
        slot={slot}
        layout="in-article"
        className="min-h-[250px] w-full"
      />
    </div>
  );
}