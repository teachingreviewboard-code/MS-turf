import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  addTurfPhoto,
  claimAdmin,
  deleteTurfPhoto,
  getAdminSettings,
  getAdminSiteData,
  listBookings,
  savePaymentSettings,
  saveSlotPrices,
  setPaymentStatus,
} from "@/lib/admin.functions";
import { confirmationMessage, fmt } from "@/lib/turf";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — MS Multi-Sport Turf" },
      { name: "description", content: "MS Multi-Sport Turf admin: bookings and payments." },
      { property: "og:title", content: "Admin — MS Multi-Sport Turf" },
      {
        property: "og:description",
        content: "Manage MS Multi-Sport Turf bookings and payment verification.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    void supabase.auth.getSession().then(({ data: d }) => setSession(d.session));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined)
    return <div className="p-16 text-center text-muted-foreground">Loading…</div>;
  if (!session) return <SignIn />;
  return <Gate email={session.user.email ?? ""} />;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className="mx-auto max-w-sm px-4 py-20">
      <h1 className="font-display text-5xl">Admin sign in</h1>
      <form
        className="mt-6 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          setBusy(false);
          if (error) setErr("Wrong email or password.");
        }}
      >
        <label className="block text-sm">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
          />
        </label>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button
          disabled={busy}
          className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}

function Gate({ email }: { email: string }) {
  const claim = useServerFn(claimAdmin);
  const q = useQuery({ queryKey: ["admin-claim"], queryFn: () => claim() });
  const signOut = () => void supabase.auth.signOut();
  if (q.isPending)
    return <div className="p-16 text-center text-muted-foreground">Checking access…</div>;
  if (!q.data?.isAdmin)
    return (
      <div className="mx-auto max-w-md p-16 text-center">
        <p>{email} doesn't have admin access.</p>
        <button onClick={signOut} className="mt-4 text-primary">
          Sign out
        </button>
      </div>
    );
  return (
    <section className="mx-auto max-w-6xl space-y-10 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-5xl">Admin</h1>
        <div className="text-sm text-muted-foreground">
          {email} ·{" "}
          <button onClick={signOut} className="text-primary">
            Sign out
          </button>
        </div>
      </div>
      <SlotPricing />
      <TurfPhotos />
      <Settings />
      <Bookings />
    </section>
  );
}

function SlotPricing() {
  const qc = useQueryClient();
  const get = useServerFn(getAdminSiteData);
  const save = useServerFn(saveSlotPrices);
  const q = useQuery({ queryKey: ["admin-site"], queryFn: () => get() });
  const [day, setDay] = useState<string | null>(null);
  const [night, setNight] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const priceDay = Number(day ?? q.data?.priceDay ?? 0);
  const priceNight = Number(night ?? q.data?.priceNight ?? 0);
  const m = useMutation({
    mutationFn: () => save({ data: { priceDay, priceNight } }),
    onSuccess: () => {
      setMsg("Slot prices saved.");
      void qc.invalidateQueries({ queryKey: ["admin-site"] });
      void qc.invalidateQueries({ queryKey: ["public-site"] });
    },
    onError: () => setMsg("Could not save slot prices."),
  });

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-display text-3xl">Slot prices</h2>
      <p className="text-sm text-muted-foreground">
        These prices apply to new bookings. Existing bookings keep their original total.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          Day slot price (₹ / hour)
          <input
            type="number"
            min={1}
            value={day ?? String(q.data?.priceDay ?? "")}
            onChange={(e) => setDay(e.target.value)}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Evening slot price (₹ / hour)
          <input
            type="number"
            min={1}
            value={night ?? String(q.data?.priceNight ?? "")}
            onChange={(e) => setNight(e.target.value)}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        The evening rate applies from 7 PM onward.
      </p>
      <button
        onClick={() => m.mutate()}
        disabled={m.isPending || priceDay < 1 || priceNight < 1}
        className="mt-4 rounded-full bg-primary px-6 py-2 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {m.isPending ? "Saving…" : "Save prices"}
      </button>
      {msg && <span className="ml-3 text-sm text-muted-foreground">{msg}</span>}
    </div>
  );
}

function TurfPhotos() {
  const qc = useQueryClient();
  const get = useServerFn(getAdminSiteData);
  const add = useServerFn(addTurfPhoto);
  const remove = useServerFn(deleteTurfPhoto);
  const q = useQuery({ queryKey: ["admin-site"], queryFn: () => get() });
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [msg, setMsg] = useState("");

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Choose a turf photo first.");
      if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
      if (file.size > 8 * 1024 * 1024) throw new Error("Photo must be under 8 MB.");
      const ext =
        (file.name.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "jpg";
      const storagePath = `photos/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("turf-photos")
        .upload(storagePath, file, { contentType: file.type });
      if (error) throw error;
      return add({
        data: {
          storagePath,
          caption: caption.trim() || undefined,
          sortOrder: (q.data?.photos.length ?? 0) + 1,
        },
      });
    },
    onSuccess: () => {
      setMsg("Photo added.");
      setFile(null);
      setCaption("");
      void qc.invalidateQueries({ queryKey: ["admin-site"] });
      void qc.invalidateQueries({ queryKey: ["public-site"] });
    },
    onError: (error) => setMsg(error instanceof Error ? error.message : "Could not upload photo."),
  });

  const deletePhoto = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      setMsg("Photo deleted.");
      void qc.invalidateQueries({ queryKey: ["admin-site"] });
      void qc.invalidateQueries({ queryKey: ["public-site"] });
    },
    onError: () => setMsg("Could not delete photo."),
  });

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-display text-3xl">Turf photos</h2>
      <p className="text-sm text-muted-foreground">
        Uploaded photos appear in the public gallery and can replace the current turf images.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className="block text-sm">
          Photo
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground"
          />
        </label>
        <label className="block text-sm">
          Caption <span className="text-muted-foreground">(optional)</span>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={120}
            placeholder="Floodlit football night"
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
          />
        </label>
        <div className="flex items-end">
          <button
            onClick={() => upload.mutate()}
            disabled={upload.isPending || !file}
            className="w-full rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:opacity-60 md:w-auto"
          >
            {upload.isPending ? "Uploading…" : "Add photo"}
          </button>
        </div>
      </div>
      {msg && <p className="mt-3 text-sm text-muted-foreground">{msg}</p>}
      {q.isPending ? (
        <p className="mt-4 text-sm text-muted-foreground">Loading photos…</p>
      ) : (q.data?.photos.length ?? 0) === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No custom turf photos yet.</p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {q.data?.photos.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-border bg-background"
            >
              <img
                src={photo.url}
                alt={photo.caption ?? "Turf photo"}
                className="h-40 w-full object-cover"
                loading="lazy"
              />
              <div className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {photo.caption || "Turf photo"}
                  </div>
                  <div className="text-xs text-muted-foreground">{photo.storagePath}</div>
                </div>
                <button
                  onClick={() => deletePhoto.mutate(photo.id)}
                  disabled={deletePhoto.isPending}
                  className="shrink-0 rounded-full border border-destructive px-3 py-1 text-xs font-semibold text-destructive disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Settings() {
  const qc = useQueryClient();
  const get = useServerFn(getAdminSettings);
  const save = useServerFn(savePaymentSettings);
  const q = useQuery({ queryKey: ["admin-settings"], queryFn: () => get() });
  const [upi, setUpi] = useState<string | null>(null);
  const [payee, setPayee] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const m = useMutation({
    mutationFn: async () => {
      let qrPath: string | undefined;
      if (file) {
        const ext =
          (file.name.split(".").pop() ?? "png").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "png";
        qrPath = `qr/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("payment-qr")
          .upload(qrPath, file, { contentType: file.type });
        if (error) throw error;
      }
      return save({
        data: {
          upiId: (upi ?? q.data?.upiId ?? "").trim(),
          payeeName: (payee ?? q.data?.payeeName ?? "MS Multi-Sport Turf").trim(),
          ...(qrPath ? { qrPath } : {}),
        },
      });
    },
    onSuccess: () => {
      setMsg("Saved.");
      setFile(null);
      void qc.invalidateQueries({ queryKey: ["admin-settings"] });
      void qc.invalidateQueries({ queryKey: ["payment-info"] });
    },
    onError: () => setMsg("Could not save. Check the UPI ID format (name@bank)."),
  });
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-display text-3xl">Payment details</h2>
      <p className="text-sm text-muted-foreground">
        Customers see these when they choose the 30% online advance.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
        <div className="space-y-3">
          <label className="block text-sm">
            UPI ID
            <input
              value={upi ?? q.data?.upiId ?? ""}
              onChange={(e) => setUpi(e.target.value)}
              placeholder="name@bank"
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Payee name
            <input
              value={payee ?? q.data?.payeeName ?? ""}
              onChange={(e) => setPayee(e.target.value)}
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            QR code image
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-1 block w-full text-sm"
            />
          </label>
          <button
            onClick={() => m.mutate()}
            disabled={m.isPending}
            className="rounded-full bg-primary px-6 py-2 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {m.isPending ? "Saving…" : "Save"}
          </button>
          {msg && <span className="ml-3 text-sm text-muted-foreground">{msg}</span>}
        </div>
        {q.data?.qrUrl ? (
          <img
            src={q.data.qrUrl}
            alt="Current payment QR"
            className="h-48 w-48 rounded-lg bg-foreground object-contain p-1"
          />
        ) : (
          <div className="flex h-48 w-48 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
            No QR yet
          </div>
        )}
      </div>
    </div>
  );
}

const STATUS: Record<string, string> = {
  awaiting_verification: "Awaiting verification",
  verified: "Advance verified",
  rejected: "Rejected (slots freed)",
  cancelled: "Cancelled",
  pay_at_turf: "Pay at turf",
  paid_in_full: "Paid in full",
};

function Bookings() {
  const qc = useQueryClient();
  const list = useServerFn(listBookings);
  const setStatus = useServerFn(setPaymentStatus);
  const [searchDraft, setSearchDraft] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const q = useQuery({
    queryKey: ["admin-bookings", bookingSearch],
    queryFn: () => list({ data: { search: bookingSearch } }),
  });
  const [filter, setFilter] = useState("all");
  const m = useMutation({
    mutationFn: (v: {
      id: string;
      status: "verified" | "rejected" | "paid_in_full" | "cancelled";
    }) => setStatus({ data: v }),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ["admin-bookings"] });
      void qc.invalidateQueries({ queryKey: ["booked"] });
    },
  });
  const rows = (q.data ?? []).filter((b) => filter === "all" || b.payment_status === filter);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl">Bookings</h2>
        <div className="flex flex-wrap gap-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setBookingSearch(searchDraft.trim().toUpperCase());
            }}
            className="flex gap-2"
          >
            <label className="sr-only" htmlFor="booking-id-search">
              Search by booking ID
            </label>
            <input
              id="booking-id-search"
              type="search"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              maxLength={20}
              pattern="[A-Za-z0-9]*"
              placeholder="Booking ID"
              className="w-36 rounded-lg border border-input bg-background px-3 py-2 text-sm sm:w-48"
            />
            <Button
              type="submit"
              variant="outline"
              className="rounded-full border-border px-4 py-2 text-sm font-semibold hover:border-primary"
            >
              Search
            </Button>
          </form>
          <select
            aria-label="Filter bookings by payment status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All</option>
            {Object.entries(STATUS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
      {q.isPending ? (
        <p className="mt-4 text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-muted-foreground">No bookings yet.</p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {rows.map((b) => (
            <div key={b.id} className="rounded-2xl border border-border bg-card p-4 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold">
                    {b.name} ·{" "}
                    <a href={`tel:${b.phone}`} className="text-primary">
                      {b.phone}
                    </a>
                  </div>
                  <div className="text-muted-foreground">
                    {b.code} · {b.booking_date}
                  </div>
                  <div>{b.slots.map(fmt).join(", ")}</div>
                  <div className="mt-1">
                    Total ₹{b.total} · Advance ₹{b.advance_amount} · Balance ₹
                    {b.total - b.advance_amount}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-xs ${b.payment_status === "awaiting_verification" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                >
                  {STATUS[b.payment_status] ?? b.payment_status}
                </span>
              </div>
              {b.screenshotUrl && (
                <a href={b.screenshotUrl} target="_blank" rel="noreferrer">
                  <img
                    src={b.screenshotUrl}
                    alt={`Payment screenshot from ${b.name}`}
                    className="mt-3 h-40 w-full rounded-lg bg-background object-contain"
                    loading="lazy"
                  />
                </a>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {b.payment_status !== "rejected" && b.payment_status !== "cancelled" && (
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-full border-primary px-4 py-1.5 font-semibold text-primary hover:bg-primary/5"
                  >
                    <a
                      href={`https://wa.me/91${b.phone}?text=${encodeURIComponent(
                        confirmationMessage({
                          code: b.code,
                          date: b.booking_date,
                          slots: b.slots,
                          name: b.name,
                          phone: b.phone,
                          total: b.total,
                          advancePaid: b.advance_amount,
                          paymentMode: b.payment_mode === "online" ? "online" : "offline",
                          verified:
                            b.payment_status === "verified" || b.payment_status === "paid_in_full",
                          paidInFull: b.payment_status === "paid_in_full",
                        }),
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      💬 Send booking confirmation
                    </a>
                  </Button>
                )}
                {b.payment_status === "awaiting_verification" && (
                  <>
                    <button
                      onClick={() => m.mutate({ id: b.id, status: "verified" })}
                      className="rounded-full bg-primary px-4 py-1.5 font-semibold text-primary-foreground"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => m.mutate({ id: b.id, status: "rejected" })}
                      className="rounded-full border border-destructive px-4 py-1.5 text-destructive"
                    >
                      Reject
                    </button>
                  </>
                )}
                {(b.payment_status === "verified" || b.payment_status === "pay_at_turf") && (
                  <button
                    onClick={() => m.mutate({ id: b.id, status: "paid_in_full" })}
                    className="rounded-full border border-border px-4 py-1.5"
                  >
                    Mark paid in full
                  </button>
                )}
                {b.payment_status !== "rejected" && b.payment_status !== "cancelled" && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={m.isPending}
                    onClick={() => {
                      const confirmed = window.confirm(
                        `Cancel booking ${b.code}? Its reserved hours will be released. Any refund must be handled separately.`,
                      );
                      if (confirmed) m.mutate({ id: b.id, status: "cancelled" });
                    }}
                  >
                    Cancel booking
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
