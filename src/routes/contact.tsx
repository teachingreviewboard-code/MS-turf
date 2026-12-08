import { createFileRoute } from "@tanstack/react-router";
import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  ADDRESS,
  BRAND_LOCATION,
  BRAND_NAME,
  MAPS_QUERY,
  PHONE,
  PHONE_RAW,
  PHONE_SECONDARY,
  TAGLINE,
} from "@/lib/turf";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — MS Multi-Sport Turf" },
      {
        name: "description",
        content:
          "Contact MS Multi-Sport Turf, Adgaon, Nashik. Call +91 86690 11871 or +91 96895 39362 for 24/7 bookings.",
      },
      { property: "og:title", content: "Contact — MS Multi-Sport Turf" },
      {
        property: "og:description",
        content:
          "Contact MS Multi-Sport Turf, Adgaon, Nashik for 24/7 football, cricket and fun sports bookings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const contactItems = [
    { icon: MapPin, label: "Address", value: ADDRESS },
    { icon: Phone, label: "Call", value: PHONE, href: `tel:${PHONE.replace(/\s/g, "")}` },
    {
      icon: Phone,
      label: "Call",
      value: PHONE_SECONDARY,
      href: `tel:${PHONE_SECONDARY.replace(/\s/g, "")}`,
    },
    { icon: Clock3, label: "Hours", value: "Open 24/7 · Book Anytime" },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Chat with our team",
      href: `https://wa.me/${PHONE_RAW}`,
    },
  ] as const;

  return (
    <>
      <section className="relative overflow-hidden border-b border-primary/10">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,oklch(69.6%_0.17_162.48/18%),transparent_34%),radial-gradient(circle_at_80%_70%,oklch(76.8%_0.233_130.85/12%),transparent_30%)]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 sm:pt-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              Contact Us
            </div>
            <h1 className="anim-up mt-6 font-display text-5xl font-extrabold leading-none sm:text-7xl">
              Let&apos;s get you <span className="text-sports-gradient">on the turf.</span>
            </h1>
            <p className="anim-up mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {BRAND_NAME}, {BRAND_LOCATION} — {TAGLINE} Call, WhatsApp or visit us for slot
              availability and group bookings.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="glass-panel reveal rounded-[2rem] p-6 sm:p-8">
            <h2 className="font-display text-3xl font-bold">Contact details</h2>
            <div className="mt-6 grid gap-3">
              {contactItems.map((item) => {
                const content = (
                  <div className="flex items-start gap-4 rounded-2xl border border-border bg-background/50 p-4 transition hover:border-primary/50">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-lime">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="mt-1 block text-sm font-semibold leading-6">
                        {item.value}
                      </span>
                    </span>
                  </div>
                );
                return "href" in item && item.href ? (
                  <a
                    key={`${item.label}-${item.value}`}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                    className="block"
                  >
                    {content}
                  </a>
                ) : (
                  <div key={`${item.label}-${item.value}`}>{content}</div>
                );
              })}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={`tel:${PHONE.replace(/\s/g, "")}`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 font-display font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-lime hover:text-background"
              >
                <Phone className="h-5 w-5" /> Call Now
              </a>
              <a
                href={`https://wa.me/${PHONE_RAW}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-5 py-3.5 font-display font-bold text-lime transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
              >
                <MessageCircle className="h-5 w-5" /> WhatsApp
              </a>
            </div>
          </div>

          <div className="glass-panel reveal overflow-hidden rounded-[2rem]">
            <iframe
              title="MS Multi-Sport Turf location map"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&z=15&output=embed`}
              className="h-[520px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
