export const recipes = [
  "Vegetable Stir Fry",
  "Pasta with Tomato Sauce",
  "Rice and Beans",
  "Veggie Sandwich",
  "Oatmeal with Fruits"
];

export const daysOfWeek = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

// Helper: pick recipe avoiding repeats if possible
function pickRecipe(usedSet = new Set(), localUsed = []) {
  const available = recipes.filter(r => !usedSet.has(r) && !localUsed.includes(r));
  if (available.length === 0) return recipes[Math.floor(Math.random() * recipes.length)];
  return available[Math.floor(Math.random() * available.length)];
}

export function generateUniqueMenu(existingMenus = []) {
  // Track recipes used per day across all previous plans
  const usedPerDay = {};
  for (const day of daysOfWeek) {
    usedPerDay[day] = new Set();
    existingMenus.forEach(menu => {
      if (menu && menu[day]) {
        menu[day].forEach(recipe => usedPerDay[day].add(recipe));
      }
    });
  }

  // Generate new menu
  let newMenu = {};
  for (const day of daysOfWeek) {
    const usedSet = usedPerDay[day];
    const dayMeals = [];
    for (let i = 0; i < 2; i++) {
      const recipe = pickRecipe(usedSet, dayMeals);
      dayMeals.push(recipe);
    }
    newMenu[day] = dayMeals;
  }

  // Verify full duplication
  const isDuplicate = existingMenus.some(existingMenu =>
    daysOfWeek.every(day =>
      JSON.stringify(existingMenu[day]) === JSON.stringify(newMenu[day])
    )
  );

  // If duplicate, shuffle a few days to break repetition
  if (isDuplicate) {
    const shuffledDays = [...daysOfWeek].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 3; i++) {
      const d = shuffledDays[i];
      newMenu[d] = newMenu[d].reverse();
    }
  }

  return newMenu;
}
