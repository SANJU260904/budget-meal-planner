import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import AddRecipeForm from "./AddRecipeForm";

function RecipeBrowser() {
  const [recipes, setRecipes] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const loadRecipes = async () => {
    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .order("estimated_cost", { ascending: true });
    setRecipes(data || []);
  };

  useEffect(() => {
    loadRecipes();
  }, []);

  // Refresh after adding
  const handleRecipeAdded = () => {
    setShowForm(false);
    loadRecipes();
  };

  return (
    <div>
      <h1>Recipe Browser</h1>
      <button onClick={() => setShowForm(true)} style={{ marginBottom: "1em" }}>
        + Add Recipe
      </button>
      {showForm && (
        <div style={{ marginBottom: "2em" }}>
          <AddRecipeForm onRecipeAdded={handleRecipeAdded} />
          <button type="button" onClick={() => setShowForm(false)} style={{ marginLeft: "1em" }}>Cancel</button>
        </div>
      )}
      <div>
        {recipes.map((r, idx) => {
          let ingredients = [];
          try {
            ingredients = typeof r.ingredients === "string"
              ? JSON.parse(r.ingredients.trim())
              : r.ingredients;
          } catch (e) {
            ingredients = [];
          }
          return (
            <div key={r.id} style={{ border: "1px solid #ccc", borderRadius: "10px", marginBottom: "1em", padding: "1.2em", maxWidth: 420, background: "#fcfcfc" }}>
              <h2 style={{ margin: 0 }}>
                {r.name} <span style={{ backgroundColor: '#ff6600', color: 'white', padding: '0.2em 0.7em', marginLeft: 8, borderRadius: '1em', fontWeight: 400 }}>${r.estimated_cost?.toFixed(2)}</span>
              </h2>
              <p style={{ margin: "0.7em 0" }}>{r.description}</p>
              <div style={{ display: "flex", gap: "1.5em", marginBottom: 8 }}>
                <span>⏱ {r.prep_time} min</span>
                <span>👥 {r.servings} serving{r.servings > 1 ? 's' : ''}</span>
              </div>
              <span style={{ borderRadius: "8px", border: "1px solid #bbb", padding: "1px 9px", marginBottom: 4, display: "inline-block", background: "#f5f5f5" }}>{r.cuisine_type}</span>
              <div>
                <strong>Ingredients:</strong>
                <ul>{ingredients.map((ingredient, i) => <li key={i}>{ingredient}</li>)}</ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RecipeBrowser;
