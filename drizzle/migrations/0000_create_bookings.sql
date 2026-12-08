CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  booking_date date NOT NULL,
  slots int[] NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  total int NOT NULL,
  advance_amount int NOT NULL DEFAULT 0,
  payment_mode text NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.booking_slots (
  booking_date date NOT NULL,
  hour int NOT NULL,
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  PRIMARY KEY (booking_date, hour)
);
CREATE INDEX booking_slots_booking_id_idx ON public.booking_slots (booking_id);
GRANT ALL ON public.bookings TO service_role;
GRANT ALL ON public.booking_slots TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_slots ENABLE ROW LEVEL SECURITY;