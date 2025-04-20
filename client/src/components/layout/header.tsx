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
            <Link href="/">
              <a className="font-heading font-bold text-2xl text-primary flex items-center">
                <HardHat className="text-yellow-500 mr-2" />
                <span>BrightPath</span>
              </a>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/">
              <a className={`font-heading font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"} transition-colors`}>
                Home
              </a>
            </Link>
            <Link href="/directory">
              <a className={`font-heading font-medium ${isActive("/directory") ? "text-primary" : "hover:text-primary"} transition-colors`}>
                Directory
              </a>
            </Link>
            <Link href="/blog">
              <a className={`font-heading font-medium ${isActive("/blog") ? "text-primary" : "hover:text-primary"} transition-colors`}>
                Blog
              </a>
            </Link>
            <Link href="/contact">
              <a className={`font-heading font-medium ${isActive("/contact") ? "text-primary" : "hover:text-primary"} transition-colors`}>
                Contact
              </a>
            </Link>
          </nav>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="font-medium">
                    {user.username}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {user.isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <a className="w-full cursor-pointer">Dashboard</a>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout} disabled={logoutMutation.isPending}>
                    {logoutMutation.isPending ? "Logging out..." : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth">
                <a className="hidden md:block">
                  <Button variant="ghost">
                    Log in
                  </Button>
                </a>
              </Link>
            )}
            
            <Link href={user ? "/contractor-listing/payment" : "/auth"}>
              <a className="hidden md:block">
                <Button variant="default" className="bg-yellow-500 hover:bg-yellow-600">
                  List Your Business
                </Button>
              </a>
            </Link>
            
            <button 
              className="md:hidden text-gray-700 hover:text-primary"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden flex flex-col space-y-3 py-4 border-t">
            <Link href="/">
              <a 
                className={`font-heading font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"} transition-colors`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
            </Link>
            <Link href="/directory">
              <a 
                className={`font-heading font-medium ${isActive("/directory") ? "text-primary" : "hover:text-primary"} transition-colors`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Directory
              </a>
            </Link>
            <Link href="/blog">
              <a 
                className={`font-heading font-medium ${isActive("/blog") ? "text-primary" : "hover:text-primary"} transition-colors`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </a>
            </Link>
            <Link href="/contact">
              <a 
                className={`font-heading font-medium ${isActive("/contact") ? "text-primary" : "hover:text-primary"} transition-colors`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
            </Link>
            
            {!user ? (
              <Link href="/auth">
                <a 
                  className="font-heading font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Log in / Register
                </a>
              </Link>
            ) : (
              <>
                {user.isAdmin && (
                  <Link href="/admin">
                    <a 
                      className="font-heading font-medium hover:text-primary transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Dashboard
                    </a>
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
            
            <Link href={user ? "/contractor-listing/payment" : "/auth"}>
              <a 
                className="inline-block px-4 py-2 rounded-md bg-yellow-500 text-white font-heading font-medium hover:bg-yellow-600 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                List Your Business
              </a>
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
