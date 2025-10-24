import React from "react";
import DashboardNav from "@/components/DashboardNav";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import AddRecipeForm from "@/components/AddRecipeForm"; // Make sure path is correct
import { supabase } from "@/integrations/supabase/client";

const AddRecipe = () => {
  const navigate = useNavigate();

  // Handler to save a recipe on submit
  const handleRecipeAdded = async (recipe) => {
    // Validate auth
    const { data: { session } } = await supabase.auth.getSession();
    if (!session || !session.user) {
      toast.error("Please sign in to add recipes");
      navigate("/auth");
      return;
    }
    // Validate fields
    if (
      !recipe.name || !recipe.description || !recipe.prep_time ||
      !recipe.servings || !recipe.cuisine_type || !recipe.ingredients || !recipe.estimated_cost
    ) {
      toast.error("Please fill all fields");
      return;
    }

    const ingredientList = recipe.ingredients
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const newRecipe = {
      user_id: session.user.id,
      name: recipe.name,
      description: recipe.description,
      prep_time: parseInt(recipe.prep_time, 10),
      servings: parseInt(recipe.servings, 10),
      cuisine_type: recipe.cuisine_type,
      ingredients: JSON.stringify(ingredientList),
      estimated_cost: parseFloat(recipe.estimated_cost),
    };

    const { error } = await supabase.from("recipes").insert([newRecipe]);

    if (error) {
      toast.error("Failed to add recipe: " + (error.message || "Unknown error"));
    } else {
      toast.success("Recipe added successfully!");
      navigate("/recipes");
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardNav />
      <main className="max-w-md mx-auto p-8">
        <h1 className="text-3xl mb-6 font-bold">Add New Recipe</h1>
        <AddRecipeForm onRecipeAdded={handleRecipeAdded} />
      </main>
    </div>
  );
};

export default AddRecipe;
