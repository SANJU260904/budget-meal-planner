import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ChefHat, Calendar, Book, ShoppingCart, DollarSign, User, LogOut } from "lucide-react";

const DashboardNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', label: 'Overview', icon: Calendar },
    { path: '/meal-plans', label: 'Meal Plans', icon: ChefHat },
    { path: '/recipes', label: 'Recipes', icon: Book },
    { path: '/grocery-list', label: 'Grocery List', icon: ShoppingCart },
    { path: '/expenses', label: 'Expenses', icon: DollarSign },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="border-b bg-card shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">Budget Meal Planner</span>
          </div>
          
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  variant={isActive ? "default" : "ghost"}
                  onClick={() => navigate(item.path)}
                  className="gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Button>
              );
            })}
            <Button variant="ghost" onClick={handleSignOut} className="gap-2 ml-2">
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>

          {/* Mobile menu */}
          <div className="md:hidden">
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden pb-4 flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                size="sm"
                variant={isActive ? "default" : "outline"}
                onClick={() => navigate(item.path)}
                className="gap-1"
              >
                <Icon className="w-3 h-3" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default DashboardNav;
