import { API_BASE_URL } from "./api";

// Images are full URLs; older uploads are paths served by the API under /uploads
export const getImageSrc = (url?: string) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE_URL}${url}`;
};
