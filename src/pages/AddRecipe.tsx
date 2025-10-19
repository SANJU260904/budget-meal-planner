import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardNav from "@/components/DashboardNav";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const AddRecipe = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [servings, setServings] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check authentication at mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && session.user) {
        setUser(session.user);
      } else {
        toast.error("Please sign in to add recipes");
        setUser(null);
        navigate("/auth");
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && session.user) {
        setUser(session.user);
      } else {
        setUser(null);
        navigate("/auth");
      }
    });

    // Cleanup
    return () => {
      if (subscription && typeof subscription.unsubscribe === "function") {
        subscription.unsubscribe();
      }
    };
  }, [navigate]);

  const addRecipe = async () => {
    if (
      !name || !description || !prepTime || !servings || !cuisineType || !ingredients || !estimatedCost
    ) {
      toast.error("Please fill all fields");
      return;
    }

    if (!user) {
      toast.error("User not authenticated");
      navigate("/auth");
      return;
    }

    setLoading(true);

    const parsedCost = parseFloat(estimatedCost);
    const parsedPrepTime = parseInt(prepTime, 10);
    const parsedServings = parseInt(servings, 10);

    if (isNaN(parsedCost) || parsedCost < 0) {
      toast.error("Estimated cost must be a positive number");
      setLoading(false);
      return;
    }
    if (isNaN(parsedPrepTime) || parsedPrepTime <= 0) {
      toast.error("Preparation time must be a positive integer");
      setLoading(false);
      return;
    }
    if (isNaN(parsedServings) || parsedServings <= 0) {
      toast.error("Servings must be a positive integer");
      setLoading(false);
      return;
    }

    const ingredientList = ingredients.split(",").map(i => i.trim()).filter(i => i.length > 0);

    const { error } = await supabase.from("recipes").insert([
      {
        user_id: user.id,
        name,
        description,
        prep_time: parsedPrepTime,
        servings: parsedServings,
        cuisine_type: cuisineType,
        ingredients: JSON.stringify(ingredientList),
        estimated_cost: parsedCost,
      }
    ]);

    if (error) {
      toast.error("Failed to add recipe: " + (error.message || "Unknown error"));
    } else {
      toast.success("Recipe added successfully!");
      // Clear form
      setName("");
      setDescription("");
      setPrepTime("");
      setServings("");
      setCuisineType("");
      setIngredients("");
      setEstimatedCost("");
      navigate("/recipes");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardNav />
      <main className="max-w-md mx-auto p-8">
        <h1 className="text-3xl mb-6 font-bold">Add New Recipe</h1>
        <label className="block mb-2 font-semibold">Recipe Name</label>
        <input type="text" className="w-full p-2 mb-4 border rounded" value={name} onChange={(e) => setName(e.target.value)} required />

        <label className="block mb-2 font-semibold">Description</label>
        <textarea rows={4} className="w-full p-2 mb-4 border rounded" value={description} onChange={(e) => setDescription(e.target.value)} required />

        <label className="block mb-2 font-semibold">Preparation Time (minutes)</label>
        <input type="number" min="1" className="w-full p-2 mb-4 border rounded" value={prepTime} onChange={(e) => setPrepTime(e.target.value)} required />

        <label className="block mb-2 font-semibold">Servings</label>
        <input type="number" min="1" className="w-full p-2 mb-4 border rounded" value={servings} onChange={(e) => setServings(e.target.value)} required />

        <label className="block mb-2 font-semibold">Cuisine Type</label>
        <input type="text" className="w-full p-2 mb-4 border rounded" value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} required />

        <label className="block mb-2 font-semibold">Ingredients (comma separated)</label>
        <textarea rows={3} className="w-full p-2 mb-4 border rounded" value={ingredients} onChange={(e) => setIngredients(e.target.value)} required />

        <label className="block mb-2 font-semibold">Estimated Cost ($)</label>
        <input type="number" min="0" step="0.01" className="w-full p-2 mb-6 border rounded" value={estimatedCost} onChange={(e) => setEstimatedCost(e.target.value)} required />

        <Button onClick={addRecipe} disabled={loading} className="w-full">
          {loading ? "Adding..." : "Add Recipe"}
        </Button>
      </main>
    </div>
  );
};


export default AddRecipe;
