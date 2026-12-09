export type CloudEvent = {
  id: string; organization_id: string; technician_id: string;
  inspection_id: string; unit_name: string; sector_name: string;
  equipment_name: string; status: 'Pendente' | 'OK' | 'Problema/falta' | 'Não tem';
  occurred_at: string;
};
type Scope = { organizationId: string; userId: string };
const key = (scope: Scope) => 'fitcheck-cloud-queue-v1:' + scope.organizationId + ':' + scope.userId;
export function readQueue(scope: Scope): CloudEvent[] {
  const raw = localStorage.getItem(key(scope));
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data) || !data.every(e => e && typeof e.id === 'string' && e.organization_id === scope.organizationId && e.technician_id === scope.userId)) throw new Error('Fila de sincronização inválida');
  return data as CloudEvent[];
}
export function enqueue(scope: Scope, event: CloudEvent): void {
  if (event.organization_id !== scope.organizationId || event.technician_id !== scope.userId) throw new Error('Conta incompatível');
  const pending = readQueue(scope);
  if (!pending.some(e => e.id === event.id)) localStorage.setItem(key(scope), JSON.stringify([...pending, event]));
}
const running = new Set<string>();
// Sender must resolve only after confirmed insertion or verified duplicate ID.
export async function flushQueue(scope: Scope, send: (event: CloudEvent) => Promise<void>): Promise<void> {
  const k = key(scope);
  if (running.has(k)) return;
  running.add(k);
  try {
    for (const event of readQueue(scope)) {
      await send(event);
      // Re-read to preserve events queued during network requests.
      localStorage.setItem(k, JSON.stringify(readQueue(scope).filter(e => e.id !== event.id)));
    }
  } finally { running.delete(k); }
}
