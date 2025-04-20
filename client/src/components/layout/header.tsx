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
              <div className="font-heading font-bold text-2xl text-primary flex items-center cursor-pointer">
                <HardHat className="text-yellow-500 mr-2" />
                <span>BrightPath</span>
              </div>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/">
              <div className={`font-heading font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}>
                Home
              </div>
            </Link>
            <Link href="/directory">
              <div className={`font-heading font-medium ${isActive("/directory") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}>
                Directory
              </div>
            </Link>
            <Link href="/blog">
              <div className={`font-heading font-medium ${isActive("/blog") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}>
                Blog
              </div>
            </Link>
            <Link href="/contact">
              <div className={`font-heading font-medium ${isActive("/contact") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}>
                Contact
              </div>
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
                        <div className="w-full cursor-pointer">Dashboard</div>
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
                <div className="hidden md:block">
                  <Button variant="ghost">
                    Log in
                  </Button>
                </div>
              </Link>
            )}
            
            <Link href={user ? "/contractor-listing/payment" : "/auth"}>
              <div className="hidden md:block">
                <Button variant="default" className="bg-yellow-500 hover:bg-yellow-600">
                  List Your Business
                </Button>
              </div>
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
              <div 
                className={`font-heading font-medium ${isActive("/") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </div>
            </Link>
            <Link href="/directory">
              <div 
                className={`font-heading font-medium ${isActive("/directory") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Directory
              </div>
            </Link>
            <Link href="/blog">
              <div 
                className={`font-heading font-medium ${isActive("/blog") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </div>
            </Link>
            <Link href="/contact">
              <div 
                className={`font-heading font-medium ${isActive("/contact") ? "text-primary" : "hover:text-primary"} transition-colors cursor-pointer`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </div>
            </Link>
            
            {!user ? (
              <Link href="/auth">
                <div 
                  className="font-heading font-medium hover:text-primary transition-colors cursor-pointer"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Log in / Register
                </div>
              </Link>
            ) : (
              <>
                {user.isAdmin && (
                  <Link href="/admin">
                    <div 
                      className="font-heading font-medium hover:text-primary transition-colors cursor-pointer"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Dashboard
                    </div>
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
              <div 
                className="inline-block px-4 py-2 rounded-md bg-yellow-500 text-white font-heading font-medium hover:bg-yellow-600 transition-colors cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
              >
                List Your Business
              </div>
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
