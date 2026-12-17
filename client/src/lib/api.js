import { supabase } from './supabase.js';

const BASE = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Єдина функція запиту до REST API: додає токен, серіалізує тіло, розбирає помилки. */
async function request(path, { method = 'GET', body, auth = false, form } = {}) {
  const headers = {};
  if (auth) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new ApiError(401, 'Увійдіть до системи');
    headers.Authorization = `Bearer ${token}`;
  }

  let payload;
  if (form) {
    payload = form; // multipart: браузер сам виставить Content-Type з boundary
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, 'Сервер недоступний. Перевірте, чи запущено API.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Помилка ${res.status}`, data?.details);
  return data;
}

export const api = {
  // довідники (публічні)
  repairTypes: () => request('/repair-types'),
  garmentTypes: () => request('/garment-types'),
  works: () => request('/works'),
  calculate: (body) => request('/calculator', { method: 'POST', body }),

  // профіль
  me: () => request('/me', { auth: true }),

  // заявки
  orders: (status) => request(`/orders${status ? `?status=${status}` : ''}`, { auth: true }),
  order: (id) => request(`/orders/${id}`, { auth: true }),
  createOrder: (body) => request('/orders', { method: 'POST', body, auth: true }),
  changeStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  uploadPhotos: (id, files) => {
    const form = new FormData();
    files.forEach((f) => form.append('photos', f));
    return request(`/orders/${id}/photos`, { method: 'POST', form, auth: true });
  },

  // пропозиції змін
  createProposal: (id, body) => request(`/orders/${id}/proposals`, { method: 'POST', body, auth: true }),
  respondProposal: (id, decision) => request(`/proposals/${id}/respond`, { method: 'POST', body: { decision }, auth: true }),

  // каталог (майстер)
  createRepairType: (body) => request('/repair-types', { method: 'POST', body, auth: true }),
  updateRepairType: (id, body) => request(`/repair-types/${id}`, { method: 'PUT', body, auth: true }),
  deleteRepairType: (id) => request(`/repair-types/${id}`, { method: 'DELETE', auth: true }),
};
