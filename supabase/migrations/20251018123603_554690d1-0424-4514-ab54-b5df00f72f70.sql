-- Create profiles table for user data
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  budget_limit DECIMAL(10, 2) DEFAULT 100.00,
  location TEXT,
  dietary_type TEXT CHECK (dietary_type IN ('vegetarian', 'non-vegetarian', 'vegan')) DEFAULT 'non-vegetarian',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create recipes table
CREATE TABLE IF NOT EXISTS public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  ingredients JSONB NOT NULL,
  instructions TEXT,
  estimated_cost DECIMAL(10, 2) NOT NULL,
  prep_time INTEGER,
  servings INTEGER DEFAULT 1,
  cuisine_type TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create meal_plans table
CREATE TABLE IF NOT EXISTS public.meal_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  total_budget DECIMAL(10, 2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create meal_plan_items table (individual meals in a plan)
CREATE TABLE IF NOT EXISTS public.meal_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_plan_id UUID NOT NULL REFERENCES public.meal_plans(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE SET NULL,
  day_of_week TEXT CHECK (day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create grocery_lists table
CREATE TABLE IF NOT EXISTS public.grocery_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_plan_id UUID NOT NULL REFERENCES public.meal_plans(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  total_cost DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  category TEXT,
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grocery_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for recipes (public read, authenticated insert)
CREATE POLICY "Anyone can view recipes" ON public.recipes FOR SELECT USING (true);

-- NEW POLICY: Allow authenticated users to add recipes
CREATE POLICY "Users can add recipes" ON public.recipes
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- RLS Policies for meal_plans
CREATE POLICY "Users can view their own meal plans" ON public.meal_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own meal plans" ON public.meal_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users
 can update their own meal plans" ON public.meal_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own meal plans" ON public.meal_plans FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for meal_plan_items
CREATE POLICY "Users can view their own meal plan items" ON public.meal_plan_items FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid()));
CREATE POLICY "Users can create their own meal plan items" ON public.meal_plan_items FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid()));
CREATE POLICY "Users can update their own meal plan items" ON public.meal_plan_items FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid()));
CREATE POLICY "Users can delete their own meal plan items" ON public.meal_plan_items FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid()));

-- RLS Policies for grocery_lists
CREATE POLICY "Users can view their own grocery lists" ON public.grocery_lists FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = grocery_lists.meal_plan_id AND meal_plans.user_id = auth.uid()));
CREATE POLICY "Users can create their own grocery lists" ON public.grocery_lists FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = grocery_lists.meal_plan_id AND meal_plans.user_id = auth.uid()));
CREATE POLICY "Users can update their own grocery lists" ON public.grocery_lists FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = grocery_lists.meal_plan_id AND meal_plans.user_id = auth.uid()));

-- RLS Policies for expenses
CREATE POLICY "Users can view their own expenses" ON public.expenses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own expenses" ON public.expenses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own expenses" ON public.expenses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own expenses" ON public.expenses FOR DELETE USING (auth.uid() = user_id);

-- Create trigger for updated_at on profiles
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_meal_plans_updated_at
  BEFORE UPDATE ON public.meal_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Insert some sample recipes
INSERT INTO public.recipes (name, description, ingredients, estimated_cost, prep_time, servings, cuisine_type, image_url) VALUES
('Vegetable Stir Fry', 'Quick and healthy stir fry with mixed vegetables', 
 '["2 cups mixed vegetables", "2 tbsp soy sauce", "1 tbsp oil", "2 cloves garlic", "1 tsp ginger"]'::jsonb, 
 4.50, 15, 2, 'Asian', null),
('Pasta with Tomato Sauce', 'Simple pasta with homemade tomato sauce', 
 '["200g pasta", "1 can tomatoes", "2 cloves garlic", "1 tbsp olive oil", "basil"]'::jsonb, 
 3.00, 20, 2, 'Italian', null),
('Rice and Beans', 'Protein-rich rice and beans combo', 
 '["1 cup rice", "1 can beans", "1 onion", "2 cloves garlic", "spices"]'::jsonb, 
 2.50, 25, 3, 'Latin American', null),
('Veggie Sandwich', 'Healthy sandwich with fresh vegetables', 
 '["4 slices bread", "lettuce", "tomato", "cucumber", "cheese", "mayo"]'::jsonb, 
 3.50, 5, 2, 'American', null),
('Oatmeal with Fruits', 'Nutritious breakfast with oats and fruits', 
 '["1 cup oats", "2 cups milk", "1 banana", "berries", "honey"]'::jsonb, 
 2.00, 10, 1, 'American', null);
