// EXPO_PUBLIC_ variables are read from mobile/.env and built into the app.
// They are visible to anyone who has the app, so never put secrets here.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("EXPO_PUBLIC_API_URL is not set. Add it to mobile/.env");
}

export const API_URL = apiUrl.replace(/\/$/, ""); // remove a trailing slash
