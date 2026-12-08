import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CalendarDays, CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_PRICES,
  SLOTS,
  fmt,
  iso,
  priceWith,
  quote,
  confirmationMessage,
  upiPaymentLink,
  type ConfirmedBooking,
} from "@/lib/turf";
import { createBooking, getBookedSlots, getPaymentInfo } from "@/lib/bookings.functions";
import { getPublicSiteData } from "@/lib/site.functions";
import { supabase } from "@/integrations/supabase/client";

export function BookingPanel() {
  const days = useMemo(() => {
    const today = new Date();
    return Array.from(
      { length: 7 },
      (_, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + index),
    );
  }, []);
  const [date, setDate] = useState(() => iso(days[0]!));
  const [selected, setSelected] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"offline" | "online">("offline");
  const [done, setDone] = useState<ConfirmedBooking | null>(null);
  const [error, setError] = useState("");
  const [shot, setShot] = useState<File | null>(null);
  const fetchPay = useServerFn(getPaymentInfo);
  const payQ = useQuery({
    queryKey: ["payment-info"],
    queryFn: () => fetchPay(),
    enabled: mode === "online",
  });
  const fetchSite = useServerFn(getPublicSiteData);
  const siteQ = useQuery({ queryKey: ["public-site"], queryFn: () => fetchSite() });
  const prices = {
    day: siteQ.data?.priceDay ?? DEFAULT_PRICES.day,
    night: siteQ.data?.priceNight ?? DEFAULT_PRICES.night,
  };
  const qc = useQueryClient();
  const fetchBooked = useServerFn(getBookedSlots);
  const book = useServerFn(createBooking);
  const bookedQ = useQuery({
    queryKey: ["booked", date],
    queryFn: () => fetchBooked({ data: { date } }),
  });
  const booked = new Set(bookedQ.data ?? []);
  const nowHour = new Date().getHours();
  const isToday = date === iso(days[0]!);
  const { total, advance } = quote(selected, prices);

  const toggle = (hour: number) =>
    setSelected((slots) =>
      slots.includes(hour)
        ? slots.filter((slot) => slot !== hour)
        : [...slots, hour].sort((a, b) => a - b),
    );

  const mutation = useMutation({
    mutationFn: async () => {
      let screenshotPath: string | undefined;
      if (mode === "online" && shot) {
        const ext =
          (shot.name.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "jpg";
        screenshotPath = `pending/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("payment-screenshots")
          .upload(screenshotPath, shot, { contentType: shot.type });
        if (uploadError) throw uploadError;
      }
      return book({
        data: {
          date,
          slots: selected,
          name: name.trim(),
          phone: phone.trim(),
          paymentMode: mode,
          ...(screenshotPath ? { screenshotPath } : {}),
        },
      });
    },
    onSuccess: (result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(result.booking);
      setSelected([]);
      setError("");
      setShot(null);
    },
    onError: () => setError("Something went wrong. Please check your details and try again."),
    onSettled: () => qc.invalidateQueries({ queryKey: ["booked", date] }),
  });

  const confirm = () => {
    if (!selected.length) return setError("Please pick at least one slot.");
    if (name.trim().length < 2) return setError("Please enter your name.");
    if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(phone.trim()))
      return setError("Please enter a valid 10-digit mobile number.");
    if (mode === "online" && !shot) return setError("Please upload your payment screenshot.");
    if (shot && shot.size > 8 * 1024 * 1024) return setError("Screenshot must be under 8 MB.");
    setError("");
    mutation.mutate();
  };

  return (
    <>
      <div className="reveal max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
          <Clock3 className="h-4 w-4" /> 24/7 Slot Availability
        </div>
        <h2 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-6xl">
          Book your <span className="text-sports-gradient">slot</span>
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          Football, cricket and fun sports on a premium floodlit turf. Pick a date, choose your
          hours and pay at the turf or with a 30% advance.
        </p>
      </div>

      <div className="mt-8 flex gap-3 overflow-x-auto pb-2">
        {days.map((day) => {
          const value = iso(day);
          const active = value === date;
          return (
            <button
              key={value}
              onClick={() => {
                setDate(value);
                setSelected([]);
              }}
              className={`min-w-[78px] shrink-0 rounded-2xl border px-4 py-3 text-center transition ${
                active
                  ? "border-lime bg-primary text-primary-foreground glow-primary"
                  : "glass-panel text-foreground hover:border-primary/60 hover:bg-primary/10"
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-[0.18em]">
                {day.toLocaleDateString("en-IN", { weekday: "short" })}
              </div>
              <div className="font-display text-3xl font-bold leading-none">{day.getDate()}</div>
              <div className="mt-1 text-xs text-current/70">
                {day.toLocaleDateString("en-IN", { month: "short" })}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="glass-panel reveal rounded-[2rem] p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold">
                <CalendarDays className="h-5 w-5 text-lime" /> Hourly slots
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Tap any green hour to add or remove it.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <i className="h-3 w-3 rounded-md border border-primary/50 bg-card" /> Available
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-3 w-3 rounded-md bg-primary" /> Selected
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-3 w-3 rounded-md bg-muted" /> Booked
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-3 w-3 rounded-md bg-destructive/50" /> Unavailable
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-6">
            {SLOTS.map((hour) => {
              const passed = isToday && hour <= nowHour;
              const taken = booked.has(hour) || passed;
              const selectedHour = selected.includes(hour);
              return (
                <button
                  key={hour}
                  disabled={taken}
                  onClick={() => toggle(hour)}
                  className={`rounded-2xl border p-3 text-left transition duration-300 ${
                    taken
                      ? "cursor-not-allowed border-transparent bg-muted/50 text-muted-foreground opacity-55"
                      : selectedHour
                        ? "border-lime bg-primary text-primary-foreground glow-primary"
                        : "glass-panel hover:-translate-y-0.5 hover:border-primary/70 hover:bg-primary/10"
                  }`}
                >
                  <div className="text-sm font-bold">{fmt(hour)}</div>
                  <div
                    className={`mt-1 text-xs ${selectedHour ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                  >
                    {bookedQ.isPending
                      ? "Checking…"
                      : taken
                        ? booked.has(hour)
                          ? "Booked"
                          : "Passed"
                        : `₹${priceWith(hour, prices)}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="glass-panel reveal h-fit rounded-[2rem] p-5 sm:p-6 lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-3xl font-bold">Your booking</h3>
              <p className="mt-1 text-sm text-muted-foreground">Multi-sport turf · open 24/7</p>
            </div>
            <div className="rounded-2xl border border-primary/25 bg-primary/10 px-3 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime">
                Selected
              </div>
              <div className="font-display text-2xl font-bold text-primary">
                {selected.length} hr{selected.length === 1 ? "" : "s"}
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3">
            <label className="block text-sm font-semibold">
              Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-input bg-background/70 px-4 py-3 text-sm outline-hidden transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Your full name"
              />
            </label>
            <label className="block text-sm font-semibold">
              Mobile
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                inputMode="tel"
                className="mt-1.5 w-full rounded-xl border border-input bg-background/70 px-4 py-3 text-sm outline-hidden transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="10-digit number"
              />
            </label>
          </div>

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            {selected.length === 0 ? (
              <p className="text-muted-foreground">
                No slots selected yet. Choose at least one hour.
              </p>
            ) : (
              selected.map((hour) => (
                <div
                  key={hour}
                  className="flex items-center justify-between rounded-xl bg-background/50 px-3 py-2"
                >
                  <span className="text-muted-foreground">{fmt(hour)}</span>
                  <span className="font-semibold text-primary">₹{priceWith(hour, prices)}</span>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl font-bold text-lime">₹{total}</span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2">
            {(
              [
                ["offline", "Pay at turf", "Full amount at the ground"],
                ["online", "30% advance online", "UPI / QR verification"],
              ] as const
            ).map(([value, title, description]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`rounded-2xl border p-4 text-left transition ${
                  mode === value
                    ? "border-lime bg-primary/15 text-foreground glow-primary"
                    : "border-border bg-background/40 hover:border-primary/50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold">{title}</span>
                  {mode === value && <CheckCircle2 className="h-5 w-5 text-lime" />}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{description}</div>
              </button>
            ))}
          </div>

          {mode === "online" && (
            <div className="mt-4 space-y-3 rounded-2xl border border-primary/20 bg-background/60 p-4 text-sm">
              {selected.length === 0 ? (
                <p className="text-muted-foreground">Pick your slots to see the advance amount.</p>
              ) : (
                <p>
                  Pay advance <span className="font-bold text-lime">₹{advance}</span> now · balance
                  ₹{total - advance} at turf
                </p>
              )}
              {payQ.isPending ? (
                <p className="text-muted-foreground">Loading payment details…</p>
              ) : !payQ.data?.upiId && !payQ.data?.qrUrl ? (
                <p className="text-muted-foreground">
                  Online payment isn't set up yet. Please choose Pay at turf.
                </p>
              ) : (
                <>
                  {payQ.data.qrUrl && (
                    <img
                      src={payQ.data.qrUrl}
                      alt="MS Multi-Sport Turf payment QR code"
                      className="mx-auto h-48 w-48 rounded-xl bg-foreground object-contain p-2"
                    />
                  )}
                  {payQ.data.upiId && (
                    <p className="text-center">
                      UPI ID: <span className="font-bold">{payQ.data.upiId}</span>
                    </p>
                  )}
                  {payQ.data.upiId && selected.length > 0 && (
                    <div className="space-y-2">
                      <Button
                        asChild
                        className="h-auto w-full whitespace-normal rounded-full px-4 py-3 text-center font-bold"
                      >
                        <a
                          href={upiPaymentLink(
                            payQ.data.upiId,
                            payQ.data.payeeName,
                            advance,
                            "MS Multi-Sport Turf booking advance",
                          )}
                        >
                          Pay ₹{advance} with UPI
                        </a>
                      </Button>
                      <p className="text-center text-xs text-muted-foreground">
                        Choose GPay, PhonePe, Paytm, Navi, or another installed UPI app.
                      </p>
                    </div>
                  )}
                  <label className="block font-semibold">
                    Upload payment screenshot
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => setShot(event.target.files?.[0] ?? null)}
                      className="mt-2 block w-full rounded-xl border border-input bg-background px-3 py-2 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:font-bold file:text-primary-foreground"
                    />
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Our team will verify your payment and confirm.
                  </p>
                </>
              )}
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <button
            onClick={confirm}
            disabled={mutation.isPending}
            className="group mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-display text-lg font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-lime hover:text-background disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? "Booking…" : "Confirm booking"}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Your booking is confirmed after slot availability is checked.
          </p>
        </aside>
      </div>

      {done &&
        (() => {
          const message = confirmationMessage(done);
          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-background/85 p-4 backdrop-blur"
              onClick={() => setDone(null)}
            >
              <div
                className="glass-panel anim-pop my-auto w-full max-w-md rounded-[2rem] p-6"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="text-center font-display text-5xl font-extrabold text-lime">
                  Booked!
                </div>
                <pre className="mt-5 max-h-[45vh] overflow-auto whitespace-pre-wrap rounded-2xl bg-background/80 p-4 font-sans text-sm leading-relaxed">
                  {message}
                </pre>
                <p className="mt-4 text-center text-sm text-muted-foreground">
                  {done.paymentMode === "online"
                    ? "MS Multi-Sport Turf will send your WhatsApp confirmation after verifying the payment."
                    : "MS Multi-Sport Turf will send your booking confirmation on WhatsApp."}
                </p>
                <button
                  onClick={() => setDone(null)}
                  className="mt-4 w-full rounded-full border border-border py-3 text-sm font-semibold text-muted-foreground transition hover:border-primary hover:text-foreground"
                >
                  Close
                </button>
              </div>
            </div>
          );
        })()}
    </>
  );
}
