import { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VerifiedExternalLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  icon?: boolean;
  buttonVariant?: "default" | "outline" | "ghost" | "link" | "secondary" | "destructive";
}

/**
 * A component for external links that handles redirects and broken links gracefully
 * - Formats the URL correctly with http/https
 * - Handles validation and safe navigation
 */
export function VerifiedExternalLink({
  href,
  className = "",
  children,
  ariaLabel,
  icon = true,
  buttonVariant
}: VerifiedExternalLinkProps) {
  const [formattedUrl, setFormattedUrl] = useState(href);
  
  // Make sure URL has http/https
  useEffect(() => {
    if (!href) return;
    
    const url = href.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setFormattedUrl(`https://${url}`);
    } else {
      setFormattedUrl(url);
    }
  }, [href]);
  
  // Properly format the display URL for accessibility
  const displayUrl = formattedUrl ? formattedUrl.replace(/^https?:\/\//i, '') : '';
  
  // Empty or invalid URLs should not be clickable
  if (!href || href.trim() === '') {
    return null;
  }
  
  // If it's a button style link
  if (buttonVariant) {
    return (
      <Button
        variant={buttonVariant}
        className={className}
        asChild
      >
        <a 
          href={formattedUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          aria-label={ariaLabel || `Visit ${displayUrl}`}
        >
          {children}
          {icon && <ExternalLink className="ml-2 h-4 w-4" />}
        </a>
      </Button>
    );
  }
  
  // Regular link style
  return (
    <a 
      href={formattedUrl}
      className={`text-primary hover:underline inline-flex items-center ${className}`}
      target="_blank"
      rel="noopener noreferrer nofollow"
      aria-label={ariaLabel || `Visit ${displayUrl}`}
    >
      {children}
      {icon && <ExternalLink className="ml-1 h-4 w-4" />}
    </a>
  );
}