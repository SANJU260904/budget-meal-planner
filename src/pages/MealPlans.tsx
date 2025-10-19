import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DashboardNav from "@/components/DashboardNav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Plus, Check } from "lucide-react";
import { toast } from "sonner";

const WEEKDAYS = [
  { key: "monday", label: "MON" },
  { key: "tuesday", label: "TUE" },
  { key: "wednesday", label: "WED" },
  { key: "thursday", label: "THU" },
  { key: "friday", label: "FRI" },
  { key: "saturday", label: "SAT" },
  { key: "sunday", label: "SUN" },
];

function shuffleArray(array: any[]) {
  return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

// Helper to get Monday of the week for a date
function getMonday(d: Date) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = (day === 0 ? -6 : 1) - day; // adjust Sun=0 to previous Monday
  date.setDate(date.getDate() + diff);
  return date;
}

const MealPlans = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [mealPlans, setMealPlans] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    checkAuth();
    loadMealPlans();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const loadMealPlans = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from("meal_plans")
        .select(`
          *,
          meal_plan_items(
            *,
            recipes(*)
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setMealPlans(data || []);
    } catch (error) {
      console.error("Error loading meal plans:", error);
    } finally {
      setLoading(false);
    }
  };

  const setActiveMealPlan = async (planId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      await supabase.from("meal_plans").update({ is_active: false }).eq("user_id", user.id);
      await supabase.from("meal_plans").update({ is_active: true }).eq("id", planId);
      await loadMealPlans();
      toast.success("Plan activated successfully");
    } catch (error) {
      toast.error("Failed to activate plan");
    }
  };

  const createMealPlan = async () => {
    setCreating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: profile } = await supabase
        .from("profiles")
        .select("budget_limit")
        .eq("id", user.id)
        .single();

      const totalBudget = profile?.budget_limit || 100;

      const { data: recipes } = await supabase
        .from("recipes")
        .select("*")
        .order("estimated_cost", { ascending: true });

      if (!recipes || recipes.length === 0) {
        throw new Error("Add some recipes first");
      }

      // Use selectedDate for meal plan start, adjust to Monday
      const mondayDate = getMonday(selectedDate);
      const weekStartStr = mondayDate.toISOString().split("T")[0];

      const { data: newPlan, error } = await supabase
        .from("meal_plans")
        .insert({
          user_id: user.id,
          week_start_date: weekStartStr,
          total_budget: totalBudget,
          is_active: false, // start inactive
        })
        .select()
        .single();

      if (error) throw error;

      const days = [
        "monday", "tuesday", "wednesday", "thursday",
        "friday", "saturday", "sunday",
      ];
      const mealTypes = ["breakfast", "lunch"];

      let mealItems = [];
      let currentCost = 0;

      for (const day of days) {
        let picked = shuffleArray([...recipes]);
        for (const mealType of mealTypes) {
          let recipe = picked.pop();
          if (!recipe) recipe = recipes[0];
          currentCost += recipe.estimated_cost || 0;
          mealItems.push({
            meal_plan_id: newPlan.id,
            recipe_id: recipe.id,
            day_of_week: day,
            meal_type: mealType
          });
        }
      }
      await supabase.from("meal_plan_items").insert(mealItems);
      toast.success("Meal plan created successfully!");
      loadMealPlans();
    } catch (error: any) {
      toast.error(error.message || "Failed to create meal plan");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <DashboardNav />
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Loading meal plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardNav />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Meal Plans</h1>
            <p className="text-muted-foreground">
              Select a week to create and manage your meal plans
            </p>
          </div>
          {/* Date picker to select week */}
          <div>
            <label htmlFor="weekPicker" className="mr-2">Select Week: </label>
            <input
              id="weekPicker"
              type="date"
              value={selectedDate.toISOString().split("T")[0]}
              onChange={(e) => setSelectedDate(new Date(e.target.value))}
              className="border rounded px-2 py-1"
            />
          </div>
          <Button onClick={createMealPlan} disabled={creating} className="gap-2">
            <Plus className="w-4 h-4" /> {creating ? "Creating..." : "New Meal Plan"}
          </Button>
        </div>
        <div className="space-y-6">
          {mealPlans.map((plan) => {
            const startDate = new Date(plan.week_start_date);
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6);
            const mealCount = plan.meal_plan_items?.length || 0;
            const totalCost = plan.meal_plan_items?.reduce(
              (sum: number, item: any) => sum + (item.recipes?.estimated_cost || 0),
              0
            ) || 0;
            return (
              <Card key={plan.id} className="shadow-soft hover:shadow-hover transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" /> Week of{" "}
                        {startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        {" - "}
                        {endDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {mealCount} meals planned • ${totalCost.toFixed(2)} estimated cost
                      </CardDescription>
                    </div>
                    {plan.is_active ? (
                      <Badge className="bg-green-600 text-white flex items-center gap-2">
                        <Check className="w-4 h-4" /> Active
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="ml-2"
                        onClick={() => setActiveMealPlan(plan.id)}
                      >
                        Activate
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2">
                    {WEEKDAYS.map(({ key, label }) => {
                      const dayMeals = plan.meal_plan_items?.filter(
                        (item: any) => item.day_of_week === key
                      ) || [];
                      return (
                        <div key={key} className="p-3 bg-muted/50 rounded-lg">
                          <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                            {label}
                          </p>
                          <div className="space-y-1">
                            {dayMeals.length > 0 ? (
                              dayMeals.map((item: any, idx: number) => (
                                <p key={idx} className="text-xs truncate">
                                  {item.recipes?.name || "No meal"}
                                </p>
                              ))
                            ) : (
                              <p className="text-xs text-gray-400">No meal</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Budget: ${plan.total_budget.toFixed(2)}
                      {totalCost > plan.total_budget && (
                        <span className="text-destructive ml-2">
                          (Over by ${(totalCost - plan.total_budget).toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        {mealPlans.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No meal plans yet</p>
              <Button onClick={createMealPlan} disabled={creating}>
                <Plus className="w-4 h-4 mr-2" /> Create Your First Meal Plan
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default MealPlans;
