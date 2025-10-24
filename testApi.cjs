const readline = require('readline');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter the recipe name you want to search: ', async (searchTerm) => {
  if (!searchTerm || searchTerm.trim() === '') {
    console.log('Please enter a valid recipe name.');
    rl.close();
    return;
  }

  const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm.trim())}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.meals) {
      console.log(`No recipes found for "${searchTerm}". Try searching for something else.`);
    } else {
      const meal = data.meals[0];
      console.log(`\nRecipe Name: ${meal.strMeal}\n`);
      console.log(`Instructions:\n${meal.strInstructions}\n`);
      console.log('Ingredients and Measures:');
      for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
          console.log(`- ${ingredient} : ${measure}`);
        }
      }
    }
  } catch (error) {
    console.error('Error fetching data from TheMealDB API:', error);
  }

  rl.close();
});
