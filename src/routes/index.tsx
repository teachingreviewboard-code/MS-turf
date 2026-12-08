import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Goal,
  MapPin,
  MessageCircle,
  PartyPopper,
  Phone,
  Star,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import academyCoaching from "@/assets/academy-coaching.png.asset.json";
import turfNight from "@/assets/turf-night.png.asset.json";
import { BookingPanel } from "@/components/BookingPanel";
import { getPublicSiteData } from "@/lib/site.functions";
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

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MS Multi-Sport Turf, Adgaon — 24/7 Sports Booking" },
      {
        name: "description",
        content:
          "Book football, cricket and fun sports at MS Multi-Sport Turf, Adgaon, Nashik. Open 24/7 with instant slot booking and Google 5.0 rating.",
      },
      { property: "og:title", content: "MS Multi-Sport Turf, Adgaon — 24/7 Sports Booking" },
      {
        property: "og:description",
        content:
          "Your ultimate destination for Football, Cricket and Fun Sports Activities — 24 Hours, 7 Days a Week!",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  { icon: Clock3, title: "Open 24/7", text: "Book Anytime, Play Anytime" },
  { icon: Zap, title: "Instant Booking", text: "Quick & Easy Slots" },
  { icon: Trophy, title: "Premium Turf", text: "Top-Quality Play Area" },
  { icon: Users, title: "Perfect for Groups", text: "Teams, Friends & More" },
] as const;

const SPORTS = [
  {
    icon: Goal,
    title: "Football",
    subtitle: "Turf Football",
    description: "A fast, floodlit football experience for matches, practice and group games.",
    image: turfNight.url,
    position: "center 30%",
    href: "/book",
    cta: "Book Football",
  },
  {
    icon: Target,
    title: "Cricket",
    subtitle: "Box Cricket",
    description: "Book a private cricket box for friends, families and weekend match nights.",
    image: academyCoaching.url,
    position: "center 40%",
    href: "/book",
    cta: "Book Cricket",
  },
  {
    icon: PartyPopper,
    title: "Fun Activities",
    subtitle: "Fun & Group Sports",
    description: "Flexible space for group activities, casual sports and unforgettable evenings.",
    image: turfNight.url,
    position: "center 65%",
    href: "/book",
    cta: "Book Activity",
  },
] as const;

const GALLERY = [
  { title: "Floodlit Football Night", image: turfNight.url, position: "center 28%", tall: true },
  { title: "Box Cricket Session", image: academyCoaching.url, position: "center 45%", tall: false },
  { title: "Turf Under Stadium Lights", image: turfNight.url, position: "center 60%", tall: false },
  { title: "Weekend Match Energy", image: academyCoaching.url, position: "center 35%", tall: true },
  { title: "Premium Play Surface", image: turfNight.url, position: "center 55%", tall: false },
  { title: "Group Sports Night", image: academyCoaching.url, position: "center 50%", tall: true },
] as const;

function Home() {
  const fetchSite = useServerFn(getPublicSiteData);
  const siteQ = useQuery({ queryKey: ["public-site"], queryFn: () => fetchSite() });
  const customPhotos = siteQ.data?.photos ?? [];
  const aboutImage = customPhotos[0]?.url ?? turfNight.url;
  const galleryItems = [
    ...customPhotos.map((photo, index) => ({
      title: photo.caption || `Turf photo ${index + 1}`,
      image: photo.url,
      position: "center",
      tall: index % 2 === 0,
    })),
    ...GALLERY,
  ].slice(0, 9);

  return (
    <>
      <section id="top" className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={turfNight.url}
            alt="MS Multi-Sport Turf floodlit football and cricket ground at night"
            className="anim-zoom h-full w-full object-cover"
            loading="eager"
          />
          <div className="hero-overlay absolute inset-0" />
          <div className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-lime/10 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.72fr)] lg:items-center lg:pt-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime backdrop-blur">
              <span className="status-dot h-2.5 w-2.5 rounded-full bg-primary" />
              Open 24/7 · Adgaon, Nashik
            </div>

            <h1 className="anim-up mt-6 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              PLAY <span className="text-primary">•</span> ENJOY{" "}
              <span className="text-primary">•</span>
              <br />
              <span className="text-sports-gradient">REPEAT!</span>
            </h1>

            <h2 className="anim-up mt-5 font-display text-2xl font-bold text-foreground sm:text-4xl">
              {BRAND_NAME}, {BRAND_LOCATION}
            </h2>
            <p className="anim-up mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Your ultimate destination for Football, Cricket and Fun Sports Activities — 24 Hours,
              7 Days a Week!
            </p>

            <div className="anim-up mt-7 flex flex-wrap gap-3">
              {[
                { icon: Goal, label: "Football" },
                { icon: Target, label: "Cricket" },
                { icon: Users, label: "Fun Activities" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/70 px-4 py-2 text-sm font-semibold text-foreground backdrop-blur"
                >
                  <Icon className="h-4 w-4 text-lime" />
                  {label}
                </span>
              ))}
            </div>

            <div className="anim-up mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/book"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 font-display text-lg font-bold text-primary-foreground shadow-xl shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-lime hover:text-background"
              >
                Book 24/7 Slot
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(MAPS_QUERY)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-7 py-4 font-display text-lg font-bold text-foreground backdrop-blur transition hover:-translate-y-0.5 hover:border-lime hover:text-lime"
              >
                <MapPin className="h-5 w-5" />
                Get Directions
              </a>
            </div>

            <div className="anim-up mt-8 inline-flex items-center gap-4 rounded-3xl border border-primary/25 bg-card/75 px-5 py-4 backdrop-blur">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-lime">
                <Star className="h-7 w-7 fill-current" />
              </div>
              <div>
                <div className="flex items-center gap-2 font-display text-3xl font-extrabold leading-none text-foreground">
                  5.0
                  <span className="text-sm font-semibold text-muted-foreground">Google Rating</span>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  32+ Reviews · Trusted by local players
                </div>
              </div>
            </div>
          </div>

          <div className="anim-float">
            <div className="glass-panel glow-primary rounded-[2rem] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.22em] text-lime">
                    Tonight&apos;s Arena
                  </div>
                  <div className="mt-2 font-display text-3xl font-extrabold">Floodlit. Ready.</div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Premium turf, clear slots and a stadium feel for every game.
                  </p>
                </div>
                <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-primary/30 bg-primary/10 text-lime">
                  <Goal className="h-10 w-10" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  ["24/7", "Open"],
                  ["3", "Sports"],
                  ["5.0", "Rating"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-border bg-background/50 px-2 py-3"
                  >
                    <div className="font-display text-2xl font-bold text-lime">{value}</div>
                    <div className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-primary/10 bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="glass-panel group rounded-3xl p-5 transition hover:-translate-y-1 hover:border-primary/60"
            >
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-lime transition group-hover:scale-110">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="reveal relative">
            <div className="overflow-hidden rounded-[2rem] border border-primary/20 bg-card">
              <img
                src={aboutImage}
                alt={customPhotos[0]?.caption || "Floodlit artificial turf at MS Multi-Sport Turf"}
                className="h-[420px] w-full object-cover transition duration-700 hover:scale-105 sm:h-[520px]"
                loading="lazy"
              />
            </div>
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl border border-primary/25 bg-background/80 px-5 py-4 backdrop-blur">
              <div>
                <div className="font-display text-xl font-bold">24/7 Match Nights</div>
                <div className="text-sm text-muted-foreground">Football · Cricket · Group Play</div>
              </div>
              <span className="status-dot h-3 w-3 rounded-full bg-primary" />
            </div>
          </div>

          <div className="reveal">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              About Our Turf
            </div>
            <h2 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
              A Premier Multi-Sport Arena in {BRAND_LOCATION}, Nashik
            </h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
              Experience the best sports environment with top-quality infrastructure, 24/7
              availability and a vibrant atmosphere.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                "Floodlit artificial turf",
                "Flexible hourly bookings",
                "Football and cricket options",
                "Perfect for teams and groups",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3 text-sm font-semibold"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                  {item}
                </div>
              ))}
            </div>
            <Link
              to="/contact"
              className="group mt-8 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-6 py-3.5 font-display text-base font-bold text-lime transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
            >
              Know More
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      <section id="sports" className="border-y border-primary/10 bg-[#0B1120] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="reveal mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              Sports Available
            </div>
            <h2 className="mt-5 font-display text-4xl font-extrabold sm:text-6xl">
              Every game. <span className="text-sports-gradient">One arena.</span>
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              Choose the sport, pick your slot and get on the turf in minutes.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {SPORTS.map(
              ({ icon: Icon, title, subtitle, description, image, position, href, cta }) => (
                <article
                  key={title}
                  className="group glass-panel reveal overflow-hidden rounded-[2rem] transition duration-500 hover:-translate-y-2 hover:border-primary/70 hover:shadow-2xl hover:shadow-primary/15"
                >
                  <div className="relative h-60 overflow-hidden">
                    <img
                      src={image}
                      alt={`${title} at ${BRAND_NAME}`}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      style={{ objectPosition: position }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
                    <div className="absolute left-5 top-5 grid h-14 w-14 place-items-center rounded-2xl border border-primary/35 bg-background/75 text-lime backdrop-blur transition group-hover:scale-110">
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="absolute bottom-5 left-5 right-5">
                      <div className="text-xs font-bold uppercase tracking-[0.2em] text-lime">
                        {subtitle}
                      </div>
                      <h3 className="mt-1 font-display text-3xl font-extrabold">{title}</h3>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="min-h-12 text-sm leading-6 text-muted-foreground">
                      {description}
                    </p>
                    <Link
                      to={href}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-lime transition hover:gap-3 hover:text-foreground"
                    >
                      {cta}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="reveal flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              Gallery
            </div>
            <h2 className="mt-5 font-display text-4xl font-extrabold sm:text-6xl">
              Match-night energy
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
            Floodlights, turf, players and game-day atmosphere — built for football, cricket and
            group fun.
          </p>
        </div>

        <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {galleryItems.map((item, index) => (
            <figure
              key={`${item.title}-${index}`}
              className={`reveal group relative mb-4 break-inside-avoid overflow-hidden rounded-[1.75rem] border border-primary/15 bg-card ${item.tall ? "h-80 sm:h-96" : "h-64 sm:h-72"}`}
              style={{ transitionDelay: `${index * 40}ms` }}
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                style={{ objectPosition: item.position }}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
              <figcaption className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                <span className="rounded-full border border-primary/25 bg-background/75 px-3 py-1.5 text-xs font-bold text-foreground backdrop-blur">
                  {item.title}
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        id="slots"
        className="relative overflow-hidden border-y border-primary/10 bg-[#0B1120] py-20 sm:py-28"
      >
        <div className="absolute inset-0 opacity-60">
          <img src={turfNight.url} alt="" className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-background/85" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <BookingPanel />
        </div>
      </section>

      <section id="location" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="reveal glass-panel rounded-[2rem] p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              Location
            </div>
            <h2 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl">
              Find us in Adgaon
            </h2>
            <div className="mt-6 space-y-5">
              <div className="flex gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-lime">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold">
                    {BRAND_NAME}, {BRAND_LOCATION}
                  </div>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{ADDRESS}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-lime">
                  <Clock3 className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold">Open 24 Hours</div>
                  <p className="mt-1 text-sm text-muted-foreground">Book Anytime • Play Anytime</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-lime">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold">Next available slot</div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose any date within the next 7 days.
                  </p>
                </div>
              </div>
            </div>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(MAPS_QUERY)}`}
              target="_blank"
              rel="noreferrer"
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-display font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-lime hover:text-background"
            >
              Get Directions
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          <div className="reveal glass-panel overflow-hidden rounded-[2rem]">
            <iframe
              title="MS Multi-Sport Turf location map"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&z=15&output=embed`}
              className="h-[420px] w-full border-0 lg:h-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 sm:pb-28">
        <div className="reveal relative overflow-hidden rounded-[2.5rem] border border-primary/20 bg-card/80 p-6 shadow-2xl shadow-primary/10 sm:p-10">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
                Contact Us
              </div>
              <h2 className="mt-5 font-display text-4xl font-extrabold sm:text-6xl">
                Ready to play?
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
                Call or WhatsApp our team for slot availability, group bookings and match-night
                enquiries.
              </p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {[PHONE, PHONE_SECONDARY].map((number) => (
                  <a
                    key={number}
                    href={`tel:${number.replace(/\s/g, "")}`}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 px-4 py-4 font-bold transition hover:border-primary/60 hover:bg-primary/10"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-lime">
                      <Phone className="h-5 w-5" />
                    </span>
                    {number}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a
                href={`tel:${PHONE.replace(/\s/g, "")}`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 font-display text-lg font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-lime hover:text-background"
              >
                <Phone className="h-5 w-5" />
                Call Now
              </a>
              <a
                href={`https://wa.me/${PHONE_RAW}?text=${encodeURIComponent(`Hi ${BRAND_NAME}, I want to book a slot.`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-7 py-4 font-display text-lg font-bold text-lime transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
              >
                <MessageCircle className="h-5 w-5" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
