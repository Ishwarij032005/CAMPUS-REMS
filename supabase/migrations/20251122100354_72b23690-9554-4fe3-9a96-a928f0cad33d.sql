-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'student', 'faculty', 'alumni');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert roles"
  ON public.user_roles
  FOR INSERT
  WITH CHECK (true);

-- Migrate existing roles from profiles to user_roles (casting through text)
INSERT INTO public.user_roles (user_id, role)
SELECT id, role::text::app_role
FROM public.profiles
ON CONFLICT (user_id, role) DO NOTHING;

-- Create storage buckets for papers and certificates
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('papers', 'papers', false),
  ('certificates', 'certificates', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for papers bucket
CREATE POLICY "Users can upload their own papers"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'papers' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own papers"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'papers' AND
    (auth.uid()::text = (storage.foldername(name))[1] OR
     public.has_role(auth.uid(), 'admin'))
  );

CREATE POLICY "Public can view approved paper files"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'papers');

-- Storage policies for certificates bucket
CREATE POLICY "Users can upload their own certificates"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'certificates' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own certificates"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'certificates' AND
    (auth.uid()::text = (storage.foldername(name))[1] OR
     public.has_role(auth.uid(), 'admin'))
  );

CREATE POLICY "Public can view approved certificate files"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'certificates');

-- Create notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info',
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
  ON public.notifications
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Update RLS policies to use has_role function
DROP POLICY IF EXISTS "Admins can manage departments" ON public.departments;
CREATE POLICY "Admins can manage departments"
  ON public.departments
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete papers" ON public.papers;
CREATE POLICY "Admins can delete papers"
  ON public.papers
  FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users can update own papers" ON public.papers;
CREATE POLICY "Users can update own papers"
  ON public.papers
  FOR UPDATE
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete events" ON public.events;
CREATE POLICY "Admins can delete events"
  ON public.events
  FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users can update own events" ON public.events;
CREATE POLICY "Users can update own events"
  ON public.events
  FOR UPDATE
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Update handle_new_user trigger to use user_roles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
BEGIN
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
  
  -- Insert into profiles
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    v_role::public.user_role
  );
  
  -- Insert into user_roles
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    v_role::public.app_role
  )
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Function to create notification when paper/event is approved
CREATE OR REPLACE FUNCTION public.notify_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    INSERT INTO public.notifications (user_id, title, message, type)
    VALUES (
      NEW.user_id,
      'Submission Approved',
      CASE
        WHEN TG_TABLE_NAME = 'papers' THEN 'Your paper "' || NEW.title || '" has been approved!'
        WHEN TG_TABLE_NAME = 'events' THEN 'Your event "' || NEW.title || '" has been approved!'
      END,
      'success'
    );
  ELSIF NEW.status = 'rejected' AND OLD.status = 'pending' THEN
    INSERT INTO public.notifications (user_id, title, message, type)
    VALUES (
      NEW.user_id,
      'Submission Rejected',
      CASE
        WHEN TG_TABLE_NAME = 'papers' THEN 'Your paper "' || NEW.title || '" was rejected. Reason: ' || COALESCE(NEW.rejection_reason, 'No reason provided')
        WHEN TG_TABLE_NAME = 'events' THEN 'Your event "' || NEW.title || '" was rejected. Reason: ' || COALESCE(NEW.rejection_reason, 'No reason provided')
      END,
      'error'
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Create triggers for notifications
CREATE TRIGGER on_paper_status_change
  AFTER UPDATE ON public.papers
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_approval();

CREATE TRIGGER on_event_status_change
  AFTER UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_approval();