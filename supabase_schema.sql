-- Jalankan di Supabase SQL Editor.
create table if not exists public.expenses (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expense_date date not null,
  amount numeric(14,2) not null check (amount > 0),
  category text not null,
  payment text not null,
  description text not null,
  updated_at timestamptz not null default now(),
  deleted boolean not null default false
);

alter table public.expenses enable row level security;

create policy "Users can read own expenses"
on public.expenses for select to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own expenses"
on public.expenses for insert to authenticated
with check (auth.uid() = user_id);

create policy "Users can update own expenses"
on public.expenses for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Tidak membuat policy untuk akses anonim.
-- Jangan pernah menaruh service_role key di aplikasi/browser.
