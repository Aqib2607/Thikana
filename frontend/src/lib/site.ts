export const DEFAULT_SITE_URL = "https://amrthikana.onrender.com";

export const SITE_URL = (
  (import.meta.env["VITE_SITE_URL"] as string | undefined) || DEFAULT_SITE_URL
).replace(/\/+$/, "");

export const SITE_TITLE = "খুলনায় বাসা ও মেস ভাড়া খুঁজুন | ঠিকানা";

export const SITE_DESCRIPTION =
  "Discover verified rental flats, bachelor rooms, student messes & sublets in Khulna (KUET, KU, Sonadanga, Boyra, Khalishpur). Compare homes side-by-side, check 6-factor match scores, and contact landlords directly — zero broker fees.";

export const OG_IMAGE_PATH = "/og-preview.jpg";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_ALT =
  "Thikana — Verified Flats, Bachelor Rooms & Student Mess in Khulna";
