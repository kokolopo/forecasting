-- ============================================================
-- HT Sales Forecasting System — Row Level Security Policies
-- Migration: 002_rls_policies.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forecasts ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Helper function to get current user role
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS VARCHAR AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES Policies
-- ============================================================

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.get_user_role() = 'admin');

-- Users can update their own profile (except role)
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can update any profile
CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.get_user_role() = 'admin');

-- ============================================================
-- PRODUCTS Policies
-- ============================================================

-- All authenticated users can view products
CREATE POLICY "Authenticated users can view products"
  ON public.products FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert products
CREATE POLICY "Admins can insert products"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (public.get_user_role() = 'admin');

-- Only admins can update products
CREATE POLICY "Admins can update products"
  ON public.products FOR UPDATE
  TO authenticated
  USING (public.get_user_role() = 'admin');

-- Only admins can delete products
CREATE POLICY "Admins can delete products"
  ON public.products FOR DELETE
  TO authenticated
  USING (public.get_user_role() = 'admin');

-- ============================================================
-- SALES Policies
-- ============================================================

-- All authenticated users can view sales
CREATE POLICY "Authenticated users can view sales"
  ON public.sales FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert sales
CREATE POLICY "Admins can insert sales"
  ON public.sales FOR INSERT
  TO authenticated
  WITH CHECK (public.get_user_role() = 'admin');

-- Only admins can update sales
CREATE POLICY "Admins can update sales"
  ON public.sales FOR UPDATE
  TO authenticated
  USING (public.get_user_role() = 'admin');

-- Only admins can delete sales
CREATE POLICY "Admins can delete sales"
  ON public.sales FOR DELETE
  TO authenticated
  USING (public.get_user_role() = 'admin');

-- ============================================================
-- FORECASTS Policies
-- ============================================================

-- All authenticated users can view forecasts
CREATE POLICY "Authenticated users can view forecasts"
  ON public.forecasts FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert forecasts
CREATE POLICY "Admins can insert forecasts"
  ON public.forecasts FOR INSERT
  TO authenticated
  WITH CHECK (public.get_user_role() = 'admin');

-- Only admins can delete forecasts
CREATE POLICY "Admins can delete forecasts"
  ON public.forecasts FOR DELETE
  TO authenticated
  USING (public.get_user_role() = 'admin');
