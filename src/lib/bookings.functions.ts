import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SLOTS, quote, type ConfirmedBooking } from "./turf";
import { bookedHours, insertBooking, paymentInfo } from "./bookings.server";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const getBookedSlots = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ date: dateSchema }).parse(d))
  .handler(async ({ data }) => bookedHours(data.date));

const bookingSchema = z.object({
  date: dateSchema,
  slots: z.array(z.number().int()).min(1).max(SLOTS.length),
  name: z.string().trim().min(2).max(60),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?91[\s-]?)?[6-9]\d{9}$/),
  paymentMode: z.enum(["online", "offline"]),
  screenshotPath: z
    .string()
    .regex(/^pending\/[\w.-]+$/)
    .optional(),
});

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => bookingSchema.parse(d))
  .handler(
    async ({
      data,
    }): Promise<{ ok: true; booking: ConfirmedBooking } | { ok: false; error: string }> => {
      const slots = [...new Set(data.slots)].sort((a, b) => a - b);
      if (slots.some((h) => !SLOTS.includes(h)))
        return { ok: false, error: "Invalid slot selected." };
      // Date must be today..+6 days in India time
      const now = new Date(Date.now() + 5.5 * 3600_000);
      const today = now.toISOString().slice(0, 10);
      const last = new Date(now.getTime() + 6 * 86400_000).toISOString().slice(0, 10);
      if (data.date < today || data.date > last)
        return { ok: false, error: "Please pick a date within the next 7 days." };
      if (data.date === today && slots.some((h) => h <= now.getUTCHours()))
        return { ok: false, error: "That time has already passed." };
      if (data.paymentMode === "online" && !data.screenshotPath)
        return { ok: false, error: "Please upload your payment screenshot." };

      const { getSlotPrices } = await import("./site.server");
      const prices = await getSlotPrices();
      const { total, advance } = quote(slots, prices);
      const online = data.paymentMode === "online";
      const advancePaid = online ? advance : 0;
      const phone = data.phone.replace(/\D/g, "").slice(-10);
      const code = `MS${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const res = await insertBooking({
        code,
        booking_date: data.date,
        slots,
        name: data.name,
        phone,
        total,
        advance_amount: advancePaid,
        payment_mode: data.paymentMode,
        payment_status: online ? "awaiting_verification" : "pay_at_turf",
        screenshot_path: online ? (data.screenshotPath ?? null) : null,
      });
      if (!res.ok)
        return {
          ok: false,
          error: "Sorry, one of those slots was just booked. Please pick another.",
        };
      return {
        ok: true,
        booking: {
          code,
          date: data.date,
          slots,
          name: data.name,
          phone,
          total,
          advancePaid,
          paymentMode: data.paymentMode,
        },
      };
    },
  );

export const getPaymentInfo = createServerFn({ method: "GET" }).handler(async () => paymentInfo());
