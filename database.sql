-- Vistula Task Manager Extended – database schema
-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- Use a NEW Supabase project (or separate tables) so Assignment 1 data is untouched.

drop table if exists tasks;
drop table if exists categories;

create table categories (
  id   bigint generated always as identity primary key,
  name text not null
);

create table tasks (
  id          bigint generated always as identity primary key,
  title       text not null,
  description text,
  completed   boolean not null default false,
  category_id bigint not null references categories(id) on delete restrict
);

-- Index to speed up filtering/joins by category
create index tasks_category_id_idx on tasks(category_id);

-- Sample data (IDs 1-3 for categories, so /tasks?category_id=eq.1 works)
insert into categories (name) values ('University'), ('Work'), ('Personal');

insert into tasks (title, description, completed, category_id) values
  ('Finish Java assignment', 'Spring Boot REST API', false, 1),
  ('Prepare presentation',   'Security in OS slides',  true,  1),
  ('Send weekly report',     null,                     false, 2),
  ('Buy groceries',          'Milk, bread, eggs',      false, 3),
  ('Book dentist',           null,                     true,  3);

-- Row Level Security (demonstration database only)
alter table categories enable row level security;
alter table tasks      enable row level security;

create policy "anon read categories"   on categories for select to anon using (true);
create policy "anon insert categories" on categories for insert to anon with check (true);

create policy "anon read tasks"   on tasks for select to anon using (true);
create policy "anon insert tasks" on tasks for insert to anon with check (true);
create policy "anon update tasks" on tasks for update to anon using (true) with check (true);
create policy "anon delete tasks" on tasks for delete to anon using (true);
