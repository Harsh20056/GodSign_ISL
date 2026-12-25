import { supabase } from './supabaseClient';

// A slash at the end of the address would give "//api", which the backend does not know
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

export const getAccessToken = async () => (await supabase.auth.getSession()).data.session?.access_token;

/** Calls our backend as the signed-in user, if there is one. Throws when the request fails. */
export const apiRequest = async (path, { method = 'GET', body } = {}) => {
  const token = await getAccessToken();
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message ?? `Request failed (${response.status})`);
  return data;
};
