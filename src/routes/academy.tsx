import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, MessageCircle, Users } from "lucide-react";
import academyCoaching from "@/assets/academy-coaching.png.asset.json";
import { BRAND_NAME, PHONE_RAW } from "@/lib/turf";

export const Route = createFileRoute("/academy")({
  head: () => ({
    meta: [
      { title: "MS Multi-Sport Academy — Under 16 Cricket Coaching" },
      {
        name: "description",
        content:
          "Cricket coaching for under 16 players at MS Multi-Sport Turf, Adgaon: batting, bowling, fielding and fitness.",
      },
      { property: "og:title", content: "MS Multi-Sport Academy — Under 16 Cricket Coaching" },
      {
        property: "og:description",
        content:
          "Cricket coaching for under 16 players at MS Multi-Sport Turf, Adgaon: batting, bowling, fielding and fitness.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademyPage,
});

function AcademyPage() {
  return (
    <section className="relative overflow-hidden border-b border-primary/10">
      <div className="absolute inset-0 opacity-35">
        <img src={academyCoaching.url} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-background/80" />
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="reveal">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
            Cricket Coaching Club · Under 16
          </div>
          <h1 className="mt-6 font-display text-5xl font-extrabold leading-none sm:text-7xl">
            MS Multi-Sport <span className="text-sports-gradient">Academy</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            A real chance for young players — structured coaching in batting, bowling, fielding and
            fitness on our own premium turf.
          </p>
          <a
            href={`https://wa.me/${PHONE_RAW}?text=${encodeURIComponent(`Hi ${BRAND_NAME}, I'd like to know more about the academy.`)}`}
            target="_blank"
            rel="noreferrer"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 font-display text-lg font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-lime hover:text-background"
          >
            <MessageCircle className="h-5 w-5" />
            Enquire on WhatsApp
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <div className="reveal grid gap-4">
          <div className="glass-panel overflow-hidden rounded-[2rem]">
            <img
              src={academyCoaching.url}
              alt={`${BRAND_NAME} academy coach guiding a young batter`}
              className="h-64 w-full object-cover sm:h-80"
              loading="lazy"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: CalendarDays, title: "4 PM – 8 PM", text: "Daily training time" },
              { icon: Users, title: "Under 16", text: "Age-focused coaching" },
              { icon: ArrowRight, title: "₹1500 / month", text: "Monthly coaching fee" },
            ].map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="glass-panel rounded-3xl p-5 transition hover:-translate-y-1 hover:border-primary/60"
              >
                <Icon className="h-6 w-6 text-lime" />
                <div className="mt-4 font-display text-2xl font-bold">{title}</div>
                <div className="mt-1 text-sm text-muted-foreground">{text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
