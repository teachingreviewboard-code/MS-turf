import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Clock3, Menu, MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import {
  ADDRESS,
  BRAND_LOCATION,
  BRAND_NAME,
  PHONE,
  PHONE_RAW,
  PHONE_SECONDARY,
  TAGLINE,
} from "@/lib/turf";

const NAV: { label: string; to: "/" | "/book"; hash?: string }[] = [
  { label: "Home", to: "/" },
  { label: "Sports", to: "/", hash: "sports" },
  { label: "Gallery", to: "/", hash: "gallery" },
  { label: "Slots", to: "/book" },
  { label: "Location", to: "/", hash: "location" },
  { label: "Contact", to: "/", hash: "contact" },
];

function Logo() {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-primary/40 bg-primary/10 text-primary glow-primary">
      <span className="font-display text-lg font-extrabold tracking-tight">MS</span>
    </span>
  );
}

function Loader() {
  const [state, setState] = useState<"on" | "out" | "off">("on");
  useEffect(() => {
    const a = setTimeout(() => setState("out"), 1300);
    const b = setTimeout(() => setState("off"), 1900);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  if (state === "off") return null;
  return (
    <div
      aria-label="Loading MS Multi-Sport Turf"
      className={`loader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background ${state === "out" ? "loader-out" : ""}`}
    >
      <div className="relative grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/15" />
        <span className="relative grid h-20 w-20 place-items-center rounded-[1.6rem] border border-primary/50 bg-primary/10 text-primary glow-primary">
          <span className="font-display text-3xl font-extrabold">MS</span>
        </span>
      </div>
      <div className="mt-6 font-display text-3xl font-bold tracking-wide">{BRAND_NAME}</div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-[0.32em] text-lime">
        {TAGLINE}
      </div>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    window.scrollTo(0, 0);
    setOpen(false);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("in")),
      { threshold: 0.12 },
    );
    const scan = () =>
      document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Loader />
      <header className="sticky top-0 z-40 border-b border-primary/10 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <Logo />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-lg font-bold tracking-wide sm:text-xl">
                {BRAND_NAME}
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-lime">
                {BRAND_LOCATION} · Open 24/7
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                {...(item.hash ? { hash: item.hash } : {})}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition hover:bg-primary/10 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-2 text-xs font-bold text-lime md:flex">
              <span className="status-dot h-2.5 w-2.5 rounded-full bg-primary" />
              OPEN 24/7
            </div>
            <Link
              to="/book"
              className="group hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-lime hover:text-background sm:inline-flex"
            >
              Book Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <button
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-11 w-11 place-items-center rounded-2xl border border-border bg-card text-foreground lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div
          className={`${open ? "block" : "hidden"} border-t border-primary/10 bg-background/95 px-4 pb-5 pt-3 backdrop-blur-xl lg:hidden`}
        >
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-bold text-lime">
              <Clock3 className="h-4 w-4" /> Open 24/7
            </span>
            <span className="text-xs text-muted-foreground">Book anytime · Play anytime</span>
          </div>
          <nav className="grid gap-1">
            {NAV.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                {...(item.hash ? { hash: item.hash } : {})}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-semibold text-muted-foreground transition hover:bg-primary/10 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground"
            >
              Book Now <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <main key={path} className="page-in pb-20 sm:pb-24">
        {children}
      </main>

      <footer className="relative overflow-hidden border-t border-primary/15 bg-[#0B1120]">
        <svg
          className="absolute inset-x-0 top-0 h-20 w-full text-primary/30"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0 80C240 10 480 10 720 48s480 38 720-8v40H0Z"
            fill="currentColor"
            opacity="0.16"
          />
          <path
            d="M0 80C260 28 520 28 780 58s460 24 660-18v40H0Z"
            fill="currentColor"
            opacity="0.28"
          />
        </svg>
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.1fr]">
            <div>
              <div className="flex items-center gap-3">
                <Logo />
                <div>
                  <div className="font-display text-xl font-bold">{BRAND_NAME}</div>
                  <div className="text-xs font-semibold uppercase tracking-[0.24em] text-lime">
                    {BRAND_LOCATION}
                  </div>
                </div>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">{TAGLINE}</p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-sm font-bold text-lime">
                <span className="status-dot h-2.5 w-2.5 rounded-full bg-primary" />
                Open 24/7 · Book Anytime
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-foreground">
                Explore
              </h2>
              <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
                <Link to="/" className="transition hover:text-lime">
                  Home
                </Link>
                <Link to="/book" className="transition hover:text-lime">
                  Book a Slot
                </Link>
                <Link to="/academy" className="transition hover:text-lime">
                  Academy
                </Link>
                <Link to="/contact" className="transition hover:text-lime">
                  Contact
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-foreground">
                Sports
              </h2>
              <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
                <Link to="/" hash="sports" className="transition hover:text-lime">
                  Football
                </Link>
                <Link to="/" hash="sports" className="transition hover:text-lime">
                  Cricket
                </Link>
                <Link to="/" hash="sports" className="transition hover:text-lime">
                  Fun Activities
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-foreground">
                Visit Us
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{ADDRESS}</p>
              <div className="mt-4 grid gap-2 text-sm">
                <a
                  href={`tel:${PHONE.replace(/\s/g, "")}`}
                  className="font-semibold text-foreground transition hover:text-lime"
                >
                  {PHONE}
                </a>
                <a
                  href={`tel:${PHONE_SECONDARY.replace(/\s/g, "")}`}
                  className="font-semibold text-foreground transition hover:text-lime"
                >
                  {PHONE_SECONDARY}
                </a>
                <a
                  href={`https://wa.me/${PHONE_RAW}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-lime transition hover:text-foreground"
                >
                  WhatsApp Us
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
            <span>
              © {new Date().getFullYear()} {BRAND_NAME}, {BRAND_LOCATION}
            </span>
            <span>{TAGLINE} · 24/7 Slot Booking</span>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3 sm:bottom-7 sm:right-6">
        <a
          href={`https://wa.me/${PHONE_RAW}?text=${encodeURIComponent(`Hi ${BRAND_NAME}, I want to book a slot.`)}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="grid h-13 w-13 place-items-center rounded-full bg-[#25D366] p-3.5 text-white shadow-xl shadow-black/25 transition hover:-translate-y-1 hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
        <a
          href={`tel:${PHONE.replace(/\s/g, "")}`}
          aria-label="Call now"
          className="grid h-13 w-13 place-items-center rounded-full bg-primary p-3.5 text-primary-foreground shadow-xl shadow-primary/25 transition hover:-translate-y-1 hover:scale-105"
        >
          <Phone className="h-6 w-6" />
        </a>
      </div>
    </div>
  );
}
