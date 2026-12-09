import type { CloudEvent } from './cloud-queue';
const url = "https://iilkoqlrdrdbhsmpaixv.supabase.co";
const publicKey = "sb_publishable_h5FcxBqqgWnJqNTwnml9MQ_NpgoXXg7";
export type CloudSession = { access_token: string; refresh_token: string; expires_in: number; user: { id: string } };
export type Membership = { user_id: string; organization_id: string; role: 'technician' | 'manager' };
async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('apikey', publicKey);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', 'Bearer ' + token);
  const response = await fetch(url + path, { ...options, headers });
  if (!response.ok) throw new Error('FitCheck Cloud: HTTP ' + response.status);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
export async function signIn(email: string, password: string): Promise<CloudSession> {
  return request<CloudSession>('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({email,password}) });
}
export async function refreshSession(refresh_token: string): Promise<CloudSession> {
  return request<CloudSession>('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({refresh_token}) });
}
export async function membership(session: CloudSession): Promise<Membership> {
  const rows = await request<Membership[]>('/rest/v1/fitcheck_members?select=user_id,organization_id,role&user_id=eq.' + encodeURIComponent(session.user.id), {}, session.access_token);
  if (rows.length !== 1) throw new Error('Usuário sem vínculo FitCheck');
  return rows[0];
}
export async function sendEvent(session: CloudSession, event: CloudEvent): Promise<void> {
  if (event.technician_id !== session.user.id) throw new Error('Conta incompatível');
  await request<void>('/rest/v1/fitcheck_events?on_conflict=id', { method:'POST', headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}, body:JSON.stringify(event) }, session.access_token);
}
export async function recentEvents(session: CloudSession): Promise<CloudEvent[]> {
  return request<CloudEvent[]>('/rest/v1/fitcheck_events?select=*&order=received_at.desc&limit=100', {}, session.access_token);
}
