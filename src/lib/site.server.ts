import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { DEFAULT_PRICES } from "@/lib/turf";

export type PublicTurfPhoto = { id: string; url: string; caption: string | null };
export type AdminTurfPhoto = PublicTurfPhoto & {
  storagePath: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
};
export type PublicSiteData = { priceDay: number; priceNight: number; photos: PublicTurfPhoto[] };
export type AdminSiteData = { priceDay: number; priceNight: number; photos: AdminTurfPhoto[] };

const PHOTO_TTL_SECONDS = 60 * 60 * 24;
const ADMIN_PHOTO_TTL_SECONDS = 60 * 60;

async function signedPhotoUrl(storagePath: string, ttlSeconds: number) {
  const { data } = await supabaseAdmin.storage
    .from("turf-photos")
    .createSignedUrl(storagePath, ttlSeconds);
  return data?.signedUrl ?? null;
}

async function readSiteSettings() {
  const { data, error } = await supabaseAdmin
    .from("site_settings")
    .select("price_day, price_night")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data) return { day: DEFAULT_PRICES.day, night: DEFAULT_PRICES.night };
  return { day: data.price_day, night: data.price_night };
}

async function readPhotoRows(includeInactive = false) {
  let query = supabaseAdmin
    .from("turf_photos")
    .select("id, storage_path, caption, sort_order, is_active, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (!includeInactive) query = query.eq("is_active", true);
  const { data, error } = await query;
  if (error) return [];
  return data ?? [];
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  try {
    const [settings, rows] = await Promise.all([readSiteSettings(), readPhotoRows()]);
    const photos = await Promise.all(
      rows.map(async (row) => {
        const url = await signedPhotoUrl(row.storage_path, PHOTO_TTL_SECONDS);
        return url ? { id: row.id, url, caption: row.caption } : null;
      }),
    );
    return {
      priceDay: settings.day,
      priceNight: settings.night,
      photos: photos.filter((photo): photo is PublicTurfPhoto => photo !== null),
    };
  } catch {
    return { priceDay: DEFAULT_PRICES.day, priceNight: DEFAULT_PRICES.night, photos: [] };
  }
}

export async function getAdminSiteData(): Promise<AdminSiteData> {
  const [settings, rows] = await Promise.all([readSiteSettings(), readPhotoRows(true)]);
  const photos = await Promise.all(
    rows.map(async (row) => {
      const url = await signedPhotoUrl(row.storage_path, ADMIN_PHOTO_TTL_SECONDS);
      return url
        ? {
            id: row.id,
            url,
            caption: row.caption,
            storagePath: row.storage_path,
            sortOrder: row.sort_order,
            isActive: row.is_active,
            createdAt: row.created_at,
          }
        : null;
    }),
  );
  return {
    priceDay: settings.day,
    priceNight: settings.night,
    photos: photos.filter((photo): photo is AdminTurfPhoto => photo !== null),
  };
}

export async function saveSlotPrices(prices: { day: number; night: number }) {
  const { error } = await supabaseAdmin.from("site_settings").upsert(
    {
      id: 1,
      price_day: prices.day,
      price_night: prices.night,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) throw new Error("Could not save slot prices");
  return { ok: true };
}

export async function getSlotPrices() {
  return readSiteSettings();
}

export async function addTurfPhoto(input: {
  storagePath: string;
  caption: string | null;
  sortOrder: number;
}) {
  const { data, error } = await supabaseAdmin
    .from("turf_photos")
    .insert({
      storage_path: input.storagePath,
      caption: input.caption,
      sort_order: input.sortOrder,
      is_active: true,
    })
    .select("id")
    .single();
  if (error) throw new Error("Could not save photo details");
  return { ok: true, id: data.id };
}

export async function deleteTurfPhoto(id: string) {
  const { data: photo, error: readError } = await supabaseAdmin
    .from("turf_photos")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();
  if (readError) throw new Error("Could not find photo");
  if (!photo) return { ok: true };
  const { error: deleteError } = await supabaseAdmin.from("turf_photos").delete().eq("id", id);
  if (deleteError) throw new Error("Could not delete photo");
  await supabaseAdmin.storage.from("turf-photos").remove([photo.storage_path]);
  return { ok: true };
}
