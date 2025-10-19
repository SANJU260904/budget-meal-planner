import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardNav from "@/components/DashboardNav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Recipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadRecipes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .order("estimated_cost", { ascending: true });
    setRecipes(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadRecipes();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <DashboardNav />
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Loading recipes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardNav />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Recipe Browser</h1>
            <p className="text-muted-foreground">
              Discover affordable, delicious recipes for your meal plans
            </p>
          </div>
          <Button onClick={() => navigate("/add-recipe")}>
            + Add Recipe
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => {
            let ingredients = [];
            try {
              ingredients = typeof recipe.ingredients === "string"
                ? JSON.parse(recipe.ingredients.trim())
                : recipe.ingredients;
            } catch (e) {
              ingredients = [];
            }

            return (
              <Card key={recipe.id} className="shadow-soft hover:shadow-hover transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg">{recipe.name}</CardTitle>
                    <Badge variant="secondary" className="ml-2">
                      ${recipe.estimated_cost.toFixed(2)}
                    </Badge>
                  </div>
                  <CardDescription>{recipe.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{recipe.prep_time || 30} min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{recipe.servings} serving{recipe.servings > 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {recipe.cuisine_type && (
                    <Badge variant="outline" className="mb-4">
                      {recipe.cuisine_type}
                    </Badge>
                  )}

                  <div className="space-y-2">
                    <p className="text-sm font-semibold">Ingredients:</p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {ingredients?.slice?.(0, 3).map?.((ingredient, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="mr-2">•</span>
                          <span>{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {recipes.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-muted-foreground mb-4">No recipes available yet</p>
              <p className="text-sm text-muted-foreground">Check back soon for new recipes!</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Recipes;
