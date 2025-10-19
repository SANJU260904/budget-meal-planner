import React, { useState } from 'react';
import MealPlanList from './components/MealPlanList';

// --- Helper data and functions ---
const recipes = [
  "Oatmeal with Fruits", "Rice and Beans", "Vegetable Stir Fry", "Veggie Sandwich", "Pasta with Tomato Sauce",
  "Dal Tadka", "Paneer Bhurji", "Chickpea Salad", "Grilled Tofu", "Veggie Burger",
  "Fruit Salad", "Tofu Curry", "Lentil Soup", "Quinoa Bowl", "Stuffed Peppers"
  // Add more recipes for better uniqueness!
];

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Shuffle array utility
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Generate a meal plan with unique recipes for each day, never repeating the same meal on the same day across plans
function generateMealPlan(existingPlans) {
  // Track which recipes have been used for each day across all plans
  let usedPerDay = {};
  existingPlans.forEach(plan => {
    Object.entries(plan.menu).forEach(([day, meals]) => {
      if (!usedPerDay[day]) usedPerDay[day] = new Set();
      meals.forEach(r => usedPerDay[day].add(r));
    });
  });

  let menu = {};
  let cost = 0;

  daysOfWeek.forEach(day => {
    // Filter out recipes used on this day in other plans
    const forbidden = usedPerDay[day] ? Array.from(usedPerDay[day]) : [];
    let choices = recipes.filter(r => !forbidden.includes(r));
    if (choices.length === 0) {
      // If all recipes are used for this day, allow repeats (but this is rare if you have enough recipes)
      choices = [...recipes];
    }
    const dailyMeals = shuffleArray(choices).slice(0, 2);
    menu[day] = dailyMeals;
    cost += dailyMeals.length * 10; // Example: each meal costs Rs. 10
  });

  return { menu, cost };
}

// --- Main App component ---
function App() {
  const [mealPlans, setMealPlans] = useState([]);

  // Add a new meal plan
  const addMealPlan = () => {
    const { menu, cost } = generateMealPlan(mealPlans);
    const newPlan = {
      id: mealPlans.length + 1,
      name: `Plan ${mealPlans.length + 1}`,
      active: false,
      menu,
      cost
    };
    setMealPlans(plans => plans.map(p => ({...p, active:false })).concat([newPlan]));
  };

  // Set active plan
  const setActivePlan = (id) => {
    setMealPlans(plans => plans.map(p => ({...p, active: p.id === id })));
  };

  return (
    <div>
      <h1>Meal Plan Selection</h1>
      <button onClick={addMealPlan}>Create New Meal Plan</button>
      <MealPlanList plans={mealPlans} onSelectActive={setActivePlan} />
      <h3>Active Meal Plan Grocery List:</h3>
      {mealPlans.filter(p => p.active).map(p => (
        <ul key={p.id}>
          {[...new Set(Object.values(p.menu).flat())].map((g, idx) => <li key={idx}>{g}</li>)}
        </ul>
      ))}
    </div>
  );
}

export default App;
