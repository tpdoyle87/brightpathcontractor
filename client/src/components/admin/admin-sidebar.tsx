import { Link } from "wouter";
import { LayoutDashboard, Users, FileText, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

type AdminPage = 'dashboard' | 'contractors' | 'blog';

interface AdminSidebarProps {
  activePage: AdminPage;
}

export const AdminSidebar = ({ activePage }: AdminSidebarProps) => {
  const { logoutMutation } = useAuth();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
  };

  return (
    <div className="bg-white border-r border-gray-200 w-64 p-4 hidden md:block">
      <div className="mb-8">
        <h1 className="text-xl font-heading font-bold text-primary mb-2">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">Manage your website content</p>
      </div>
      
      <nav className="space-y-1">
        <Link 
          href="/admin"
          className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'dashboard' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <LayoutDashboard className="h-4 w-4 mr-3" />
          <span>Dashboard</span>
        </Link>
        
        <Link 
          href="/admin/contractors"
          className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'contractors' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <Users className="h-4 w-4 mr-3" />
          <span>Contractors</span>
        </Link>
        
        <Link 
          href="/admin/blog"
          className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'blog' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <FileText className="h-4 w-4 mr-3" />
          <span>Blog Posts</span>
        </Link>
      </nav>
      
      <div className="mt-8">
        <Button 
          variant="outline" 
          className="w-full flex items-center" 
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
        >
          {logoutMutation.isPending ? (
            <span>Logging out...</span>
          ) : (
            <>
              <LogOut className="h-4 w-4 mr-2" />
              <span>Log Out</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default AdminSidebar;