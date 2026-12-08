import { createFileRoute } from "@tanstack/react-router";
import { BookingPanel } from "@/components/BookingPanel";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a Slot — MS Multi-Sport Turf" },
      {
        name: "description",
        content:
          "Book 24/7 football, cricket and fun sports slots at MS Multi-Sport Turf, Adgaon, Nashik.",
      },
      { property: "og:title", content: "Book a Slot — MS Multi-Sport Turf" },
      {
        property: "og:description",
        content:
          "Book 24/7 football, cricket and fun sports slots at MS Multi-Sport Turf, Adgaon, Nashik.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BookPage,
});

function BookPage() {
  return (
    <section id="book" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      <BookingPanel />
    </section>
  );
}
