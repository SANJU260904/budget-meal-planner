import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DashboardNav from "@/components/DashboardNav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ShoppingCart } from "lucide-react";

const GroceryList = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [groceryItems, setGroceryItems] = useState<any[]>([]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    checkAuth();
    loadGroceryList();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/auth');
    }
  };

  const loadGroceryList = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch only the active meal plan for the user
      const { data: mealPlans } = await supabase
        .from('meal_plans')
        .select(`
          *,
          meal_plan_items (
            *,
            recipes (*)
          )
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .limit(1);

      if (!mealPlans || mealPlans.length === 0 || !mealPlans[0].meal_plan_items) {
        setGroceryItems([]);
        setLoading(false);
        return;
      }

      // Aggregate and deduplicate ingredients from recipes in the active meal plan
      const ingredientsMap = new Map<string, number>();
      for (const item of mealPlans[0].meal_plan_items) {
        if (item.recipes?.ingredients) {
          let ingredients: string[] = [];
          try {
            ingredients = typeof item.recipes.ingredients === 'string'
              ? JSON.parse(item.recipes.ingredients)
              : item.recipes.ingredients;
          } catch {
            ingredients = [];
          }
          ingredients.forEach((ingredient: string) => {
            const count = ingredientsMap.get(ingredient) || 0;
            ingredientsMap.set(ingredient, count + 1);
          });
        }
      }
      const items = Array.from(ingredientsMap.entries()).map(([name, count]) => ({
        name,
        count,
      }));

      setGroceryItems(items);
    } catch (error) {
      setGroceryItems([]);
      console.error('Error loading grocery list:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (itemName: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(itemName)) {
      newChecked.delete(itemName);
    } else {
      newChecked.add(itemName);
    }
    setCheckedItems(newChecked);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <DashboardNav />
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Loading grocery list...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardNav />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Grocery List</h1>
          <p className="text-muted-foreground">
            Shopping list generated from your active meal plans
          </p>
        </div>

        <Card className="shadow-soft max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              Your Shopping List
            </CardTitle>
            <CardDescription>
              {groceryItems.length} items • {checkedItems.size} checked
            </CardDescription>
          </CardHeader>
          <CardContent>
            {groceryItems.length > 0 ? (
              <div className="space-y-3">
                {groceryItems.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <Checkbox
                      id={item.name}
                      checked={checkedItems.has(item.name)}
                      onCheckedChange={() => toggleItem(item.name)}
                      className="mt-1"
                    />
                    <label
                      htmlFor={item.name}
                      className={`flex-1 cursor-pointer ${
                        checkedItems.has(item.name)
                          ? "line-through text-muted-foreground"
                          : ""
                      }`}
                    >
                      <p className="font-medium">{item.name}</p>
                      {item.count > 1 && (
                        <p className="text-sm text-muted-foreground">
                          Used in {item.count} recipes
                        </p>
                      )}
                    </label>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">
                  No items in your grocery list
                </p>
                <p className="text-sm text-muted-foreground">
                  Create or activate a meal plan to generate your shopping list
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default GroceryList;
