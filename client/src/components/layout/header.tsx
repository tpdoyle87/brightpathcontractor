import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { HardHat, Menu, X, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  
  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-2">
            <Link href="/" className="font-heading font-bold text-2xl text-primary flex items-center" aria-label="BrightPath Contractors Home">
              <HardHat className="text-yellow-500 mr-2" aria-hidden="true" />
              <span>BrightPath</span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8" aria-label="Main Navigation">
            <Link 
              href="/" 
              className={`font-heading font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"} transition-colors`}
              aria-current={isActive("/") ? "page" : undefined}
            >
              Home
            </Link>
            <Link 
              href="/directory" 
              className={`font-heading font-medium ${isActive("/directory") ? "text-primary" : "hover:text-primary"} transition-colors`}
              aria-current={isActive("/directory") ? "page" : undefined}
            >
              Directory
            </Link>
            <Link 
              href="/blog" 
              className={`font-heading font-medium ${isActive("/blog") ? "text-primary" : "hover:text-primary"} transition-colors`}
              aria-current={isActive("/blog") ? "page" : undefined}
            >
              Blog
            </Link>
            <Link 
              href="/contact" 
              className={`font-heading font-medium ${isActive("/contact") ? "text-primary" : "hover:text-primary"} transition-colors`}
              aria-current={isActive("/contact") ? "page" : undefined}
            >
              Contact
            </Link>
          </nav>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full" aria-label="User menu">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="font-medium">
                    {user.username}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/contractor-dashboard" className="w-full cursor-pointer">
                      My Dashboard
                    </Link>
                  </DropdownMenuItem>
                  {user.isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="w-full cursor-pointer">
                        Admin Dashboard
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout} disabled={logoutMutation.isPending}>
                    {logoutMutation.isPending ? "Logging out..." : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:block">
                <Link href="/auth">
                  <Button variant="ghost">
                    Log in
                  </Button>
                </Link>
              </div>
            )}
            
            <div className="hidden md:block">
              <Link href={user ? "/contractor-listing/payment" : "/auth"}>
                <Button variant="default" className="bg-yellow-500 hover:bg-yellow-600">
                  List Your Business
                </Button>
              </Link>
            </div>
            
            <button 
              className="md:hidden text-gray-700 hover:text-primary"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden flex flex-col space-y-3 py-4 border-t" aria-label="Mobile Navigation">
            <Link 
              href="/" 
              className={`font-heading font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"} transition-colors`}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive("/") ? "page" : undefined}
            >
              Home
            </Link>
            <Link 
              href="/directory" 
              className={`font-heading font-medium ${isActive("/directory") ? "text-primary" : "hover:text-primary"} transition-colors`}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive("/directory") ? "page" : undefined}
            >
              Directory
            </Link>
            <Link 
              href="/blog" 
              className={`font-heading font-medium ${isActive("/blog") ? "text-primary" : "hover:text-primary"} transition-colors`}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive("/blog") ? "page" : undefined}
            >
              Blog
            </Link>
            <Link 
              href="/contact" 
              className={`font-heading font-medium ${isActive("/contact") ? "text-primary" : "hover:text-primary"} transition-colors`}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive("/contact") ? "page" : undefined}
            >
              Contact
            </Link>
            
            {!user ? (
              <Link 
                href="/auth" 
                className="font-heading font-medium hover:text-primary transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Log in / Register
              </Link>
            ) : (
              <>
                <Link 
                  href="/contractor-dashboard" 
                  className="font-heading font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Dashboard
                </Link>
                {user.isAdmin && (
                  <Link 
                    href="/admin" 
                    className="font-heading font-medium hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button 
                  className="font-heading font-medium text-left hover:text-primary transition-colors"
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  disabled={logoutMutation.isPending}
                >
                  {logoutMutation.isPending ? "Logging out..." : "Log out"}
                </button>
              </>
            )}
            
            <Link 
              href={user ? "/contractor-listing/payment" : "/auth"} 
              className="inline-block px-4 py-2 rounded-md bg-yellow-500 text-white font-heading font-medium hover:bg-yellow-600 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              List Your Business
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
