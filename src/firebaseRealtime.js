const DATABASE_URL = process.env.REACT_APP_FIREBASE_DATABASE_URL;
const DATABASE_SECRET = process.env.REACT_APP_FIREBASE_DATABASE_SECRET;

const normalizeDatabaseUrl = () => (DATABASE_URL ? DATABASE_URL.replace(/\/$/, "") : "");

const safeProfileKey = (profileId) =>
  encodeURIComponent(profileId)
    .replace(/\./g, "%2E")
    .replace(/#/g, "%23")
    .replace(/\$/g, "%24")
    .replace(/\[/g, "%5B")
    .replace(/\]/g, "%5D");

const buildUrl = (profileId) => {
  const baseUrl = normalizeDatabaseUrl();
  if (!baseUrl) return "";

  const authQuery = DATABASE_SECRET ? `?auth=${encodeURIComponent(DATABASE_SECRET)}` : "";
  return `${baseUrl}/profiles/${safeProfileKey(profileId)}.json${authQuery}`;
};

export const isFirebaseEnabled = () => Boolean(normalizeDatabaseUrl());

export const getFirebaseStatus = () =>
  isFirebaseEnabled()
    ? "Firebase Realtime Database conectado"
    : "Firebase no configurado: usando base local";

export async function readCloudProfile(profileId) {
  const url = buildUrl(profileId);
  if (!url) return null;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("No se pudo leer el perfil en Firebase");
  }

  return response.json();
}

export async function saveCloudProfile(profileId, profileData) {
  const url = buildUrl(profileId);
  if (!url) return { synced: false };

  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...profileData,
      firebaseActualizado: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error("No se pudo guardar el perfil en Firebase");
  }

  return { synced: true };
}
