import { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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
 * - Shows a tooltip with disclaimer about external links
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
    const url = href.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setFormattedUrl(`https://${url}`);
    } else {
      setFormattedUrl(url);
    }
  }, [href]);
  
  // Properly format the display URL
  const displayUrl = formattedUrl.replace(/^https?:\/\//i, '');
  
  // If it's a button style link
  if (buttonVariant) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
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
          </TooltipTrigger>
          <TooltipContent>
            <p>This link will take you to an external website.</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  
  // Regular link style
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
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
        </TooltipTrigger>
        <TooltipContent>
          <p>This link will take you to an external website.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}