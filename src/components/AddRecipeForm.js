import React, { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const AddRecipeForm = ({ onRecipeAdded }) => {
  const [recipe, setRecipe] = useState({
    name: "",
    description: "",
    prep_time: "",
    servings: "",
    cuisine_type: "",
    ingredients: "",
    estimated_cost: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setRecipe({ ...recipe, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (
      !recipe.name || !recipe.description || !recipe.prep_time ||
      !recipe.servings || !recipe.cuisine_type || !recipe.ingredients || !recipe.estimated_cost
    ) {
      setError("Please fill all fields.");
      return;
    }

    setLoading(true);
    setError("");

    // Convert ingredients from comma separated string to array
    const ingredientList = recipe.ingredients
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    // Fetch authenticated user for user_id
    const { data: { session } } = await supabase.auth.getSession();

    const newRecipe = {
      user_id: session?.user?.id,
      name: recipe.name,
      description: recipe.description,
      prep_time: parseInt(recipe.prep_time, 10),
      servings: parseInt(recipe.servings, 10),
      cuisine_type: recipe.cuisine_type,
      ingredients: JSON.stringify(ingredientList),
      estimated_cost: parseFloat(recipe.estimated_cost),
    };

    const { error: insertError } = await supabase.from("recipes").insert([newRecipe]);
    setLoading(false);

    if (insertError) {
      setError(insertError.message || "Failed to add recipe");
    } else {
      setRecipe({
        name: "",
        description: "",
        prep_time: "",
        servings: "",
        cuisine_type: "",
        ingredients: "",
        estimated_cost: "",
      });
      setError("");
      if (onRecipeAdded) onRecipeAdded(); // Optionally trigger a refresh
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Recipe Name:
        <input
          type="text"
          name="name"
          value={recipe.name}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        Description:
        <textarea
          name="description"
          value={recipe.description}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        Preparation Time (minutes):
        <input
          type="number"
          name="prep_time"
          value={recipe.prep_time}
          onChange={handleChange}
          required
          min="0"
        />
      </label>
      <label>
        Servings:
        <input
          type="number"
          name="servings"
          value={recipe.servings}
          onChange={handleChange}
          required
          min="1"
        />
      </label>
      <label>
        Cuisine Type:
        <input
          type="text"
          name="cuisine_type"
          value={recipe.cuisine_type}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        Ingredients (comma separated):
        <textarea
          name="ingredients"
          value={recipe.ingredients}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        Estimated Cost ($):
        <input
          type="number"
          name="estimated_cost"
          value={recipe.estimated_cost}
          onChange={handleChange}
          required
          step="0.01"
          min="0"
        />
      </label>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? "Adding..." : "Add Recipe"}
      </button>
    </form>
  );
};

export default AddRecipeForm;
