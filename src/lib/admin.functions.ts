import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { releasesBookingSlots } from "@/lib/turf";

async function assertAdmin(
  supabase: {
    rpc: (
      fn: "has_role",
      args: { _user_id: string; _role: "admin" },
    ) => PromiseLike<{ data: boolean | null }>;
  },
  userId: string,
) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Not an admin");
}

// The first account to sign in becomes admin (sign-ups are closed; accounts are created by the owner).
export const claimAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: mine } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (mine) return { isAdmin: true };
    const { count } = await supabaseAdmin
      .from("user_roles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if ((count ?? 0) > 0) return { isAdmin: false };
    await supabaseAdmin.from("user_roles").insert({ user_id: context.userId, role: "admin" });
    return { isAdmin: true };
  });

export const listBookings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        search: z
          .string()
          .trim()
          .max(20)
          .regex(/^[a-zA-Z0-9]*$/)
          .default(""),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const bookingsQuery = context.supabase
      .from("bookings")
      .select(
        "id, code, booking_date, slots, name, phone, total, advance_amount, payment_mode, payment_status, screenshot_path, created_at",
      )
      .order("created_at", { ascending: false });
    const result = data.search
      ? await bookingsQuery.ilike("code", `%${data.search}%`).limit(50)
      : await bookingsQuery.limit(200);
    const { data: bookings, error } = result;
    if (error) throw new Error("Could not load bookings");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return Promise.all(
      bookings.map(async (b) => {
        let screenshotUrl: string | null = null;
        if (b.screenshot_path) {
          const { data: s } = await supabaseAdmin.storage
            .from("payment-screenshots")
            .createSignedUrl(b.screenshot_path, 3600);
          screenshotUrl = s?.signedUrl ?? null;
        }
        return { ...b, screenshotUrl };
      }),
    );
  });

export const setPaymentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum([
          "verified",
          "rejected",
          "awaiting_verification",
          "pay_at_turf",
          "paid_in_full",
          "cancelled",
        ]),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("bookings")
      .update({ payment_status: data.status })
      .eq("id", data.id);
    if (error) throw new Error("Could not update");
    if (releasesBookingSlots(data.status)) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: slotError } = await supabaseAdmin
        .from("booking_slots")
        .delete()
        .eq("booking_id", data.id);
      if (slotError) throw new Error("Could not release booking slots");
    }
    return { ok: true };
  });

export const getAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { paymentInfo } = await import("./bookings.server");
    return paymentInfo();
  });

export const savePaymentSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        upiId: z
          .string()
          .trim()
          .max(80)
          .regex(/^$|^[\w.-]+@[\w.-]+$/),
        payeeName: z.string().trim().min(1).max(80),
        qrPath: z
          .string()
          .regex(/^qr\/[\w.-]+$/)
          .optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("payment_settings")
      .update({
        upi_id: data.upiId || null,
        payee_name: data.payeeName,
        updated_at: new Date().toISOString(),
        ...(data.qrPath ? { qr_path: data.qrPath } : {}),
      })
      .eq("id", 1);
    if (error) throw new Error("Could not save");
    return { ok: true };
  });

export const getAdminSiteData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { getAdminSiteData: loadAdminSiteData } = await import("./site.server");
    return loadAdminSiteData();
  });

export const saveSlotPrices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        priceDay: z.number().int().min(1).max(100000),
        priceNight: z.number().int().min(1).max(100000),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { saveSlotPrices: savePrices } = await import("./site.server");
    return savePrices({ day: data.priceDay, night: data.priceNight });
  });

export const addTurfPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        storagePath: z.string().regex(/^photos\/[\w.-]+$/),
        caption: z.string().trim().max(120).optional(),
        sortOrder: z.number().int().min(0).max(10000).default(0),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { addTurfPhoto: insertPhoto } = await import("./site.server");
    return insertPhoto({
      storagePath: data.storagePath,
      caption: data.caption?.trim() || null,
      sortOrder: data.sortOrder,
    });
  });

export const deleteTurfPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { deleteTurfPhoto: removePhoto } = await import("./site.server");
    return removePhoto(data.id);
  });
