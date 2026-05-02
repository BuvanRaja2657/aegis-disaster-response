-- ENTERPRISE DISASTER PLATFORM SCHEMA

-- 1. Users Table (Extended Profiles)
CREATE TABLE users (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE,
  full_name TEXT,
  role TEXT DEFAULT 'civilian',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. User Settings
CREATE TABLE user_settings (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE PRIMARY KEY,
  language_preference TEXT DEFAULT 'English (US)',
  push_notifications BOOLEAN DEFAULT TRUE,
  dark_mode BOOLEAN DEFAULT TRUE,
  location_tracking BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Active Disasters
CREATE TABLE active_disasters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL, -- earthquake, flood, storm, etc.
  location TEXT,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  severity TEXT DEFAULT 'Medium', -- Low, Medium, High, Critical
  radius_km REAL DEFAULT 50,
  status TEXT DEFAULT 'active', -- active, resolved
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE active_disasters ENABLE ROW LEVEL SECURITY;

-- Users can read/write their own data
CREATE POLICY "Users can manage their own profile" ON users FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users can manage their own settings" ON user_settings FOR ALL USING (auth.uid() = user_id);

-- Everyone can read active disasters
CREATE POLICY "Anyone can read active disasters" ON active_disasters FOR SELECT USING (TRUE);

-- 4. Trigger to create settings on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  
  INSERT INTO public.user_settings (user_id)
  VALUES (new.id);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
