// URL base de la API. Sin VITE_API_URL se usa /api en el mismo origen: el ALB
// (Kubernetes) o nginx (compose) enrutan /api al backend, y en desarrollo lo
// hace el proxy de Vite. VITE_API_URL puede venir con o sin el sufijo /api.
export function resolveApiUrl(viteBase) {
  if (viteBase) {
    return viteBase.endsWith('/api') ? viteBase : `${viteBase.replace(/\/+$/, '')}/api`;
  }
  return '/api';
}

export const API_URL = resolveApiUrl(import.meta.env?.VITE_API_URL);
