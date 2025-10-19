import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChefHat, DollarSign, ShoppingCart, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-meal-planning.jpg";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        
        <div className="relative container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6 animate-fade-in">
              Budget Meal Planner
            </h1>
            <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 animate-fade-in">
              Plan delicious, affordable meals tailored to your budget and dietary preferences
            </p>
            <div className="flex gap-4 justify-center animate-fade-in">
              <Button 
                size="lg" 
                onClick={() => navigate('/auth')}
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 shadow-hover transition-all"
              >
                Get Started Free
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/auth')}
                className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Everything You Need to Eat Well on a Budget
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 hover:shadow-hover transition-shadow bg-gradient-card">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <ChefHat className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Smart Meal Planning</h3>
              <p className="text-muted-foreground">
                AI-powered weekly meal plans that fit your budget and preferences
              </p>
            </Card>

            <Card className="p-6 hover:shadow-hover transition-shadow bg-gradient-card">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-4">
                <DollarSign className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Budget Tracking</h3>
              <p className="text-muted-foreground">
                Set your budget and track expenses to stay within your limits
              </p>
            </Card>

            <Card className="p-6 hover:shadow-hover transition-shadow bg-gradient-card">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <ShoppingCart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Grocery Lists</h3>
              <p className="text-muted-foreground">
                Auto-generated shopping lists with cost estimates for each meal plan
              </p>
            </Card>

            <Card className="p-6 hover:shadow-hover transition-shadow bg-gradient-card">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-4">
                <TrendingDown className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Cost Optimization</h3>
              <p className="text-muted-foreground">
                Find the most affordable recipes based on local grocery prices
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            How It Works
          </h2>
          
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex gap-6 items-start">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-bold text-xl">
                1
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Create Your Profile</h3>
                <p className="text-muted-foreground">
                  Set your weekly budget, location, and dietary preferences (vegetarian, vegan, or non-vegetarian)
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-bold text-xl">
                2
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Get Personalized Meal Plans</h3>
                <p className="text-muted-foreground">
                  Receive weekly meal suggestions optimized for your budget with affordable, nutritious recipes
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-bold text-xl">
                3
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Shop Smart</h3>
                <p className="text-muted-foreground">
                  Use generated grocery lists with cost breakdowns to shop efficiently and save money
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-bold text-xl">
                4
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Track & Improve</h3>
                <p className="text-muted-foreground">
                  Monitor your food expenses and adjust plans to continuously improve your budget
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-hero">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            Ready to Start Saving?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of students eating better and spending less
          </p>
          <Button 
            size="lg"
            onClick={() => navigate('/auth')}
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 shadow-hover"
          >
            Create Free Account
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>© 2025 Budget Meal Planner. Making healthy eating affordable for students.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
