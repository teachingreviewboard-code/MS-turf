CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.payment_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  upi_id text,
  payee_name text,
  qr_path text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.payment_settings (id, payee_name) VALUES (1, 'Titan Turf');
GRANT SELECT, UPDATE ON public.payment_settings TO authenticated;
GRANT ALL ON public.payment_settings TO service_role;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read payment settings" ON public.payment_settings FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update payment settings" ON public.payment_settings FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

ALTER TABLE public.bookings ADD COLUMN screenshot_path text;
GRANT SELECT, UPDATE ON public.bookings TO authenticated;
CREATE POLICY "Admins read bookings" ON public.bookings FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update bookings" ON public.bookings FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX bookings_created_at_idx ON public.bookings (created_at DESC);

CREATE POLICY "Admins manage QR" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'payment-qr' AND (select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK (bucket_id = 'payment-qr' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read screenshots" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'payment-screenshots' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Anyone uploads screenshots" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'payment-screenshots' AND name LIKE 'pending/%');