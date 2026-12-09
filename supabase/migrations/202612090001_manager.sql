-- Apply only to a dedicated FitCheck Supabase project after review.
create table public.fitcheck_members (
  user_id uuid primary key references auth.users(id),
  organization_id uuid not null,
  role text not null check (role in ('technician','manager'))
);
alter table public.fitcheck_members enable row level security;
create policy member_self on public.fitcheck_members for select to authenticated using (user_id = auth.uid());
create table public.fitcheck_events (
  id uuid primary key,
  organization_id uuid not null,
  technician_id uuid not null references auth.users(id),
  inspection_id uuid not null,
  unit_name text not null,
  sector_name text not null,
  equipment_name text not null,
  status text not null check (status in ('Pendente','OK','Problema/falta','Não tem')),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now()
);
alter table public.fitcheck_events enable row level security;
create policy event_read on public.fitcheck_events for select to authenticated using (
 exists(select 1 from public.fitcheck_members m where m.user_id=auth.uid() and m.organization_id=fitcheck_events.organization_id and (m.role='manager' or fitcheck_events.technician_id=auth.uid()))
);
create policy event_insert on public.fitcheck_events for insert to authenticated with check (
 technician_id=auth.uid() and exists(select 1 from public.fitcheck_members m where m.user_id=auth.uid() and m.organization_id=fitcheck_events.organization_id and m.role='technician')
);
revoke all on public.fitcheck_members, public.fitcheck_events from anon, authenticated;
grant select on public.fitcheck_members to authenticated;
grant select, insert on public.fitcheck_events to authenticated;
alter publication supabase_realtime add table public.fitcheck_events;
