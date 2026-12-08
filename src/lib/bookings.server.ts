import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function bookedHours(date: string) {
  const { data, error } = await supabaseAdmin
    .from("booking_slots")
    .select("hour")
    .eq("booking_date", date);
  if (error) throw new Error("Could not load slots");
  return data.map((r) => r.hour);
}

export async function insertBooking(row: {
  code: string;
  booking_date: string;
  slots: number[];
  name: string;
  phone: string;
  total: number;
  advance_amount: number;
  payment_mode: string;
  payment_status: string;
  screenshot_path: string | null;
}) {
  const { data, error } = await supabaseAdmin.from("bookings").insert(row).select("id").single();
  if (error) throw new Error("Could not save booking");
  const { error: slotErr } = await supabaseAdmin
    .from("booking_slots")
    .insert(
      row.slots.map((hour) => ({ booking_date: row.booking_date, hour, booking_id: data.id })),
    );
  if (slotErr) {
    await supabaseAdmin.from("bookings").delete().eq("id", data.id);
    return { ok: false as const };
  }
  return { ok: true as const };
}

export async function paymentInfo() {
  const { data } = await supabaseAdmin
    .from("payment_settings")
    .select("upi_id, payee_name, qr_path")
    .eq("id", 1)
    .maybeSingle();
  let qrUrl: string | null = null;
  if (data?.qr_path) {
    const { data: signed } = await supabaseAdmin.storage
      .from("payment-qr")
      .createSignedUrl(data.qr_path, 3600);
    qrUrl = signed?.signedUrl ?? null;
  }
  return {
    upiId: data?.upi_id ?? null,
    payeeName: data?.payee_name ?? "MS Multi-Sport Turf",
    qrUrl,
  };
}
