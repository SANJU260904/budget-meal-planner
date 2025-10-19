import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import MealPlanList from "./MealPlanList";
import { generateUniqueMenu, daysOfWeek } from "./generateUniqueMenu";

const supabase = createClient(
  "https://xyzcompany.supabase.co",
  "public-anon-key"
);

const MOCK_USER_ID = "some-valid-user-uuid";

function getStartOfThisWeek() {
  return new Date().toISOString().slice(0, 10);
}

function MealPlanSelector() {
  const [mealPlans, setMealPlans] = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [newBudget, setNewBudget] = useState(100);

  useEffect(() => {
    async function fetchMealPlans() {
      const { data: plans } = await supabase
        .from("meal_plans")
        .select(
          "id, week_start_date, total_budget, is_active, meal_plan_items(id, day_of_week, meal_type, recipe:recipes(name))"
        )
        .eq("user_id", MOCK_USER_ID);

      if (!plans) return setMealPlans([]);

      const plansWithMenus = plans.map(plan => {
        let menu = {};
        plan.meal_plan_items?.forEach(item => {
          const dayCap =
            item.day_of_week.charAt(0).toUpperCase() +
            item.day_of_week.slice(1);
          if (!menu[dayCap]) menu[dayCap] = [];
          if (item.recipe) menu[dayCap].push(item.recipe.name);
        });
        return {
          ...plan,
          menu,
          cost: plan.total_budget || 0,
          active: plan.is_active,
          name: `Week of ${plan.week_start_date}`
        };
      });
      setMealPlans(plansWithMenus);
    }
    fetchMealPlans();
  }, [refresh]);

  async function handleSelectActive(id) {
    await supabase
      .from("meal_plans")
      .update({ is_active: false })
      .eq("user_id", MOCK_USER_ID);
    await supabase
      .from("meal_plans")
      .update({ is_active: true })
      .eq("id", id);
    setRefresh(r => !r);
  }

  async function addMealPlan() {
    const existingMenus = mealPlans.map(p => p.menu);
    const newMenu = generateUniqueMenu(existingMenus);

    const weekStart = getStartOfThisWeek();
    const { data: added } = await supabase
      .from("meal_plans")
      .insert({
        user_id: MOCK_USER_ID,
        week_start_date: weekStart,
        total_budget: newBudget,
        is_active: false
      })
      .select();

    if (!added?.length) return;
    const newPlanId = added[0].id;

    // Add meals
    for (const day of daysOfWeek) {
      for (let i = 0; i < newMenu[day].length; i++) {
        const recipeName = newMenu[day][i];
        const { data: recipesFound } = await supabase
          .from("recipes")
          .select("id")
          .eq("name", recipeName);
        if (!recipesFound?.length) continue;

        await supabase.from("meal_plan_items").insert({
          meal_plan_id: newPlanId,
          recipe_id: recipesFound[0].id,
          day_of_week: day.toLowerCase(),
          meal_type: i === 0 ? "lunch" : "dinner"
        });
      }
    }
    setRefresh(r => !r);
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Meal Plan Selector</h2>
      <label>
        Budget:
        <input
          type="number"
          value={newBudget}
          onChange={e => setNewBudget(Number(e.target.value))}
        />
      </label>
      <button onClick={addMealPlan}>Add New Plan</button>
      <MealPlanList plans={mealPlans} onSelectActive={handleSelectActive} />
    </div>
  );
}

export default MealPlanSelector;
