const DEFAULT_API_BASE_URL = 'http://localhost:3000';

const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();

export const API_BASE_URL = (configuredApiBaseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '');

export const apiUrl = (path: string) => {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

export const assetUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('data:') || /^https?:\/\//i.test(path)) return path;
  return apiUrl(path.replace(/^\/+/, ''));
};
