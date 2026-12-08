export const BRAND_NAME = "MS Multi-Sport Turf";
export const BRAND_LOCATION = "Adgaon";
export const TAGLINE = "PLAY • ENJOY • REPEAT!";
export const PHONE = "+91 86690 11871";
export const PHONE_RAW = "918669011871";
export const PHONE_SECONDARY = "+91 96895 39362";
export const PHONE_SECONDARY_RAW = "919689539362";
export const SLOTS = Array.from({ length: 24 }, (_, hour) => hour);
export const PRICE_DAY = 500;
export const PRICE_NIGHT = 600;
export type SlotPrices = { day: number; night: number };
export const DEFAULT_PRICES: SlotPrices = { day: PRICE_DAY, night: PRICE_NIGHT };
export const priceWith = (hour: number, prices: SlotPrices = DEFAULT_PRICES) =>
  hour >= 19 ? prices.night : prices.day;
export const price = (hour: number) => priceWith(hour);
export const releasesBookingSlots = (status: string) =>
  status === "rejected" || status === "cancelled";
export const ADDRESS =
  "Medical College Phata, Shinde Vasti / Shinde Mala, Mauli Nagar, Adgaon, Nashik – 422003";
export const MAPS_QUERY = ADDRESS;
export const fmt = (h: number) => {
  const s = (x: number) => `${((x + 11) % 12) + 1} ${x % 24 < 12 ? "AM" : "PM"}`;
  return `${s(h)} – ${s(h + 1)}`;
};
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export type Booking = {
  id: string;
  date: string;
  slots: number[];
  sport: string;
  name: string;
  phone: string;
  total: number;
};

export const ADVANCE_RATE = 0.3;
export const quote = (slots: number[], prices: SlotPrices = DEFAULT_PRICES) => {
  const total = slots.reduce((sum, hour) => sum + priceWith(hour, prices), 0);
  return { total, advance: Math.ceil(total * ADVANCE_RATE) };
};

export type ConfirmedBooking = {
  code: string;
  date: string;
  slots: number[];
  name: string;
  phone: string;
  total: number;
  advancePaid: number;
  paymentMode: "online" | "offline";
  verified?: boolean;
  paidInFull?: boolean;
};

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}.00`;
const time12 = (x: number) =>
  `${String(((x + 11) % 12) + 1).padStart(2, "0")}:00 ${x % 24 < 12 ? "AM" : "PM"}`;
export const balanceDue = (b: Pick<ConfirmedBooking, "total" | "advancePaid" | "paidInFull">) =>
  b.paidInFull ? 0 : b.total - b.advancePaid;

export function upiPaymentLink(upiId: string, payeeName: string, amount: number, note: string) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export function confirmationMessage(b: ConfirmedBooking) {
  const [y, m, d] = b.date.split("-").map(Number);
  const day = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const times = b.slots.map((h) => `${time12(h)} – ${time12(h + 1)}`).join(", ");
  const verificationPending = b.paymentMode === "online" && !b.verified;
  const due = balanceDue(b);
  return [
    verificationPending
      ? "⏳ MS Multi-Sport Turf booking received — payment verification pending"
      : "🎉 MS Multi-Sport Turf booking confirmed!",
    "",
    `👤 Name: ${b.name} · ${b.phone}`,
    `🆔 Booking ID: ${b.code}`,
    `📅 Date: ${day}`,
    `🕒 Time: ${times}`,
    `⏱️ Duration: ${b.slots.length} Hour${b.slots.length > 1 ? "s" : ""}`,
    "🏟️ Sports Turf",
    "━━━━━━━━━━━━",
    "💳 Payment Details:",
    `💰 Total Amount: ${rupees(b.total)}`,
    b.paidInFull
      ? `✅ Paid in Full: ${rupees(b.total)}`
      : b.paymentMode === "online"
        ? `${verificationPending ? "⏳ Advance Submitted" : "✅ Advance Paid"}: ${rupees(b.advancePaid)}${verificationPending ? " (verification pending)" : ""}`
        : `💵 Advance: ${rupees(b.advancePaid)} (pay at turf)`,
    `💸 Balance Due: ${rupees(due)}${b.paidInFull ? " (paid in full)" : due > 0 ? " (pay at turf)" : ""}`,
    "━━━━━━━━━━━━",
    "🙏 Thank you for choosing MS Multi-Sport Turf",
    `📍 ${ADDRESS}`,
    `📞 Ground help: ${PHONE} · ${PHONE_SECONDARY}`,
    "Have a great game! ⚽🏏🔥",
  ].join("\n");
}
