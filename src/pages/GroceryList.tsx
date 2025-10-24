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

  // --- New Expense Prompt State
  const [showExpensePrompt, setShowExpensePrompt] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState("");

  useEffect(() => {
    checkAuth();
    loadGroceryList();
  }, []);

  useEffect(() => {
    if (
      groceryItems.length > 0 &&
      checkedItems.size === groceryItems.length
    ) {
      setShowExpensePrompt(true);
    }
  }, [checkedItems, groceryItems]);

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

  // --- New: Handle Expense Submission
  const handleExpenseSubmit = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      if (!expenseAmount) throw new Error("Enter amount");

      const { error } = await supabase.from("expenses").insert({
        user_id: user.id,
        amount: parseFloat(expenseAmount),
        category: "Groceries",
        description: "Grocery shopping via checklist",
        date: new Date().toISOString().split("T")[0]
      });
      if (error) throw error;
      setShowExpensePrompt(false);
      setExpenseAmount("");
      setCheckedItems(new Set());
      alert("Expense recorded!"); // Swap with toast.success if you use toast
    } catch (error: any) {
      alert(error.message || "Failed to record expense"); // Swap with toast.error
    }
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

        {/* ---- New: Auto expense entry modal ---- */}
        {showExpensePrompt && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/25"
            style={{ backdropFilter: "blur(2px)" }}
          >
            <div className="bg-white rounded-lg shadow-lg p-6 w-[95vw] max-w-sm">
              <h2 className="text-xl font-semibold mb-2">Shopping Complete!</h2>
              <p className="mb-4">Enter your total bill amount to log your grocery expense:</p>
              <input
                className="w-full border rounded p-2 mb-3"
                type="number"
                min="0"
                step="0.01"
                value={expenseAmount}
                onChange={e => setExpenseAmount(e.target.value)}
                placeholder="Total amount spent (in USD)"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  className="flex-1 py-2 px-4 rounded bg-green-600 text-white font-bold"
                  onClick={handleExpenseSubmit}
                >Add Expense</button>
                <button
                  className="flex-1 py-2 px-4 rounded bg-gray-300 text-gray-800 font-bold"
                  onClick={() => setShowExpensePrompt(false)}
                >Cancel</button>
              </div>
            </div>
          </div>
        )}
        {/* ---- End Modal ---- */}

      </main>
    </div>
  );
};

export default GroceryList;
