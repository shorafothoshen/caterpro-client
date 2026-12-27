// Server API base url. .env-e duivabei dewa jabe:
// NEXT_PUBLIC_API_URL=http://localhost:5000/api
// NEXT_PUBLIC_API_URL=http://localhost:5000   (sheshe /api na thakleo cholbe)
export const getApiBaseUrl = () => {
  const url = (
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:5000/api"
  ).replace(/\/$/, "");
  return url.endsWith("/api") ? url : `${url}/api`;
};
