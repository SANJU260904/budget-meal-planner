import React, { useState, useRef } from "react";

const AddRecipeForm = ({ onRecipeAdded, onRecipeSelect }) => {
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
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const containerRef = useRef();
  const inputRef = useRef();

  // Helper to generate ingredient list from meal object
  function generateIngredientList(meal) {
    let list = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const meas = meal[`strMeasure${i}`];
      if (ing && ing.trim()) {
        list.push(`${ing}${meas && meas.trim() ? ` (${meas.trim()})` : ''}`);
      }
    }
    return list.join(', ');
  }

  // Generates a simple 1-line description about the dish
  function generateDescription(meal) {
    const base = meal.strMeal;
    const area = meal.strArea ? meal.strArea : "";
    const category = meal.strCategory ? meal.strCategory.toLowerCase() : "";
    // Example: "Classic Italian pizza with cheese and tomato."
    // Fallback: "Popular American beef dish."
    if (category && area)
      return `A classic ${area.toLowerCase()} ${category} dish.`;
    if (area)
      return `A traditional dish from ${area}.`;
    if (category)
      return `A popular ${category} dish.`;
    return `A delicious homemade meal.`;
  }

  // Estimate cook time and servings
  function estimatePrepTime(meal) {
    return 30; // default as MealDB rarely provides
  }
  function estimateServings(meal) {
    let count = 0;
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      if (ing && ing.trim()) count++;
    }
    return Math.max(2, Math.floor(count / 3));
  }

  // Estimate cost by counting ingredients
  function estimateCost(ingredientString) {
    if (!ingredientString) return "";
    const ingredients = ingredientString.split(',');
    const avgCostPerItem = 0.75; // dollar guess per item
    return (ingredients.length * avgCostPerItem).toFixed(2);
  }

  // Fetch suggestions while user types
  const fetchSuggestions = async (e) => {
    handleChange(e);
    const value = e.target.value.trim();
    if (value.length > 1) {
      try {
        const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(value)}`;
        const response = await fetch(url);
        const data = await response.json();
        setSuggestions(data.meals ? data.meals.map(m => ({ name: m.strMeal, meal: m })) : []);
        setShowSuggestions(!!(data.meals && data.meals.length));
      } catch {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // When suggestion clicked
  const selectSuggestion = (sug) => {
    const description = generateDescription(sug.meal);
    const ingredientsList = generateIngredientList(sug.meal);

    setRecipe({
      ...recipe,
      name: sug.meal.strMeal,
      description,
      cuisine_type: sug.meal.strArea || "",
      ingredients: ingredientsList,
      prep_time: estimatePrepTime(sug.meal),
      servings: estimateServings(sug.meal),
      estimated_cost: estimateCost(ingredientsList),
    });
    setSuggestions([]);
    setShowSuggestions(false);
    if (inputRef.current) inputRef.current.blur();
    if (onRecipeSelect) onRecipeSelect(sug.meal);
  };

  const handleChange = (e) => {
    setRecipe({ ...recipe, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onRecipeAdded) onRecipeAdded(recipe);
  };

  React.useEffect(() => {
    const handler = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <form onSubmit={handleSubmit} style={{ position: 'relative', maxWidth: 400 }}>
      <div ref={containerRef} style={{ position: "relative", width: "100%", marginBottom: 24 }}>
        <label style={{ display: 'block', marginBottom: 4 }}>Recipe Name:</label>
        <input
          ref={inputRef}
          type="text"
          name="name"
          value={recipe.name}
          onChange={fetchSuggestions}
          autoComplete="off"
          required
          style={{
            width: "100%",
            padding: 8,
            borderRadius: 4,
            border: '1px solid #ccc'
          }}
          onFocus={() => { if (suggestions.length) setShowSuggestions(true); }}
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul style={{
            position: 'absolute',
            top: 45,
            left: 0,
            right: 0,
            background: '#fff',
            border: '1px solid #ccc',
            maxHeight: 150,
            overflowY: 'auto',
            listStyle: 'none',
            padding: 0,
            margin: 0,
            zIndex: 1000,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          }}>
            {suggestions.map((sug, idx) => (
              <li
                key={sug.name + idx}
                style={{
                  padding: '8px',
                  cursor: 'pointer',
                  borderBottom: idx < suggestions.length - 1 ? '1px solid #eee' : 'none'
                }}
                onMouseDown={() => selectSuggestion(sug)}
              >
                {sug.name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <label>Description:</label>
      <textarea
        name="description"
        value={recipe.description}
        onChange={handleChange}
        rows={2}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
        required
      />
      <label>Preparation Time (minutes):</label>
      <input
        type="number"
        name="prep_time"
        value={recipe.prep_time}
        onChange={handleChange}
        required
        min={0}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <label>Servings:</label>
      <input
        type="number"
        name="servings"
        value={recipe.servings}
        onChange={handleChange}
        required
        min={1}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <label>Cuisine Type:</label>
      <input
        type="text"
        name="cuisine_type"
        value={recipe.cuisine_type}
        onChange={handleChange}
        required
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <label>Ingredients (comma separated):</label>
      <textarea
        name="ingredients"
        value={recipe.ingredients}
        onChange={handleChange}
        rows={3}
        required
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <label>Estimated Cost ($):</label>
      <input
        type="number"
        name="estimated_cost"
        value={recipe.estimated_cost}
        onChange={handleChange}
        required
        min={0}
        step="0.01"
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button
        type="submit"
        style={{
          width: "100%",
          background: "#10B981",
          color: "#fff",
          padding: "10px",
          borderRadius: "4px",
          marginTop: 8,
          border: "none",
          fontWeight: "bold",
        }}
        disabled={loading}
      >
        {loading ? "Adding..." : "Add Recipe"}
      </button>
    </form>
  );
};

export default AddRecipeForm;
