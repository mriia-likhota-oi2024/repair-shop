-- =====================================================================
-- «Майстерня ремонту одягу» — схема PostgreSQL (Supabase)
-- Виконати в Supabase: SQL Editor -> New query -> Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Типи ----------
create type user_role       as enum ('client', 'master');
create type order_status    as enum ('new','assessment','approval','in_progress','ready','issued','cancelled');
create type proposal_status as enum ('pending','accepted','rejected');

-- ---------- Профілі (розширення auth.users) ----------
create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text not null default '',
  phone      text,
  role       user_role not null default 'client',
  created_at timestamptz not null default now()
);

-- Автоматичне створення профілю при реєстрації
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          new.raw_user_meta_data->>'phone');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- Довідники ----------
create table garment_types (
  code  text primary key,
  name  text not null,
  coef  numeric(4,2) not null check (coef > 0)   -- коефіцієнт k_g
);

create table repair_types (
  id          serial primary key,
  name        text not null,
  description text,
  base_price  numeric(10,2) not null check (base_price >= 0),  -- B, грн
  unit        text not null default 'шт',
  days        int  not null default 3 check (days > 0),
  active      boolean not null default true
);

create table works (
  id             serial primary key,
  title          text not null,
  description    text,
  repair_type_id int references repair_types(id) on delete set null,
  image_before   text,
  image_after    text
);

-- ---------- Заявки ----------
create table orders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references profiles(id) on delete cascade,
  garment_type   text not null references garment_types(code),
  repair_type_id int  not null references repair_types(id),
  description    text not null,
  complexity     smallint not null default 1 check (complexity between 1 and 3),
  urgent         boolean  not null default false,
  quantity       int      not null default 1 check (quantity between 1 and 20),
  est_price      numeric(10,2) not null,
  final_price    numeric(10,2),
  status         order_status not null default 'new',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index orders_user_idx   on orders(user_id);
create index orders_status_idx on orders(status);

create table order_photos (
  id         serial primary key,
  order_id   uuid not null references orders(id) on delete cascade,
  path       text not null,                    -- шлях у Storage bucket
  created_at timestamptz not null default now()
);

create table change_proposals (
  id          serial primary key,
  order_id    uuid not null references orders(id) on delete cascade,
  text        text not null,
  new_price   numeric(10,2) not null check (new_price >= 0),
  status      proposal_status not null default 'pending',
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);

create table status_history (
  id         serial primary key,
  order_id   uuid not null references orders(id) on delete cascade,
  status     order_status not null,
  changed_by uuid references profiles(id),
  changed_at timestamptz not null default now()
);

-- ---------- Безпека (RLS) ----------
-- Бекенд працює із service_role (обходить RLS). Прямий доступ клієнтів закрито,
-- крім публічного читання довідників.
alter table profiles         enable row level security;
alter table orders           enable row level security;
alter table order_photos     enable row level security;
alter table change_proposals enable row level security;
alter table status_history   enable row level security;
alter table garment_types    enable row level security;
alter table repair_types     enable row level security;
alter table works            enable row level security;

create policy "public read garment_types" on garment_types for select using (true);
create policy "public read repair_types"  on repair_types  for select using (active);
create policy "public read works"         on works         for select using (true);

-- ---------- Storage ----------
insert into storage.buckets (id, name, public)
values ('order-photos', 'order-photos', false)
on conflict (id) do nothing;

-- ---------- Початкові дані ----------
insert into garment_types (code, name, coef) values
  ('shirt',   'Сорочка / блуза',  1.00),
  ('trousers','Брюки / джинси',   1.10),
  ('dress',   'Сукня / спідниця', 1.20),
  ('jacket',  'Піджак / куртка',  1.40),
  ('coat',    'Пальто / пуховик', 1.70),
  ('knitwear','Трикотаж / светр', 1.10);

insert into repair_types (name, description, base_price, unit, days) values
  ('Вкорочення низу виробу', 'Підшивання довжини штанів, спідниць, суконь зі збереженням оригінального шва.', 150, 'шт', 2),
  ('Заміна блискавки',       'Видалення старої та пришивання нової блискавки відповідної довжини і кольору.', 220, 'шт', 3),
  ('Ремонт підкладки',       'Заміна або штопка підкладки у куртках, пальто, піджаках.',                      280, 'шт', 4),
  ('Штопка та латки',        'Художня штопка, декоративні та приховані латки на одязі.',                      120, 'шт', 3),
  ('Заміна фурнітури',       'Гудзики, кнопки, зав''язки, пряжки, гумки.',                                     90, 'шт', 1),
  ('Підгонка по фігурі',     'Звуження, розширення, перенесення плечових швів, коригування посадки.',         350, 'шт', 5);

insert into works (title, description, repair_type_id) values
  ('Скорочення джинсів з оригінальним швом', 'Збережено фабричний подвійний шов.', 1),
  ('Заміна блискавки у пуховику',            'Нова металева блискавка, підібрана за кольором.', 2),
  ('Заміна підкладки пальто',                'Нова віскозна підкладка, укріплені пройми.', 3),
  ('Штопка вовняного светра',                'Непомітна ремонтна штопка на ліктях.', 4);

-- ---------- Призначення майстра ----------
-- Після реєстрації акаунта майстра виконайте (підставте його email):
-- update profiles set role = 'master'
--   where id = (select id from auth.users where email = 'master@example.com');
