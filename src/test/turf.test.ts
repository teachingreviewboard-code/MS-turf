import { describe, expect, it } from "vitest";
import { balanceDue, price, quote, releasesBookingSlots, SLOTS, upiPaymentLink } from "@/lib/turf";

describe("turf pricing", () => {
  it("releases reserved hours when an admin cancels a booking", () => {
    expect(releasesBookingSlots("cancelled")).toBe(true);
  });
  it("keeps the 10–11 AM and 11 AM–12 PM slots bookable", () => {
    expect(SLOTS).toContain(10);
    expect(SLOTS).toContain(11);
  });
  it("supports true 24/7 hourly booking", () => {
    expect(SLOTS).toContain(0);
    expect(SLOTS).toContain(5);
    expect(SLOTS).toContain(16);
    expect(SLOTS).toContain(18);
    expect(SLOTS).toContain(22);
    expect(SLOTS).toContain(23);
    expect(SLOTS).toHaveLength(24);
  });
  it("charges ₹500/hr outside the evening window", () => {
    expect(price(0)).toBe(500);
    expect(price(6)).toBe(500);
    expect(price(15)).toBe(500);
    expect(price(18)).toBe(500);
  });
  it("charges ₹600/hr from 7 PM to midnight", () => {
    expect(price(19)).toBe(600);
    expect(price(21)).toBe(600);
    expect(price(22)).toBe(600);
    expect(price(23)).toBe(600);
  });
  it("advance is 30% of the total", () => {
    expect(quote([20, 21])).toEqual({ total: 1200, advance: 360 });
  });
  it("opens a UPI payment request with the payee, exact advance, and INR currency", () => {
    expect(
      upiPaymentLink("ms@ybl", "MS Multi-Sport Turf", 150, "MS Multi-Sport Turf booking advance"),
    ).toBe(
      "upi://pay?pa=ms%40ybl&pn=MS+Multi-Sport+Turf&am=150.00&cu=INR&tn=MS+Multi-Sport+Turf+booking+advance",
    );
  });
  it("leaves no balance after the admin marks a booking paid in full", () => {
    expect(balanceDue({ total: 1200, advancePaid: 360, paidInFull: true })).toBe(0);
  });
});
