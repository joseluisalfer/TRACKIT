-- TRACKIT · esquema de Supabase (ejecutar una vez en SQL Editor)
create table if not exists public.trackit_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

alter table public.trackit_data enable row level security;

-- Cada usuario solo puede leer y escribir su propia fila
create policy "trackit: solo mis datos" on public.trackit_data
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
