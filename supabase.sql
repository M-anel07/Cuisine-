-- À coller une fois dans Supabase > SQL Editor.
create table propositions(
 id bigint generated always as identity primary key,
 cree_le timestamptz not null default now(),
 statut text not null default 'attente' check (statut in ('attente','validee')),
 recette jsonb not null check (pg_column_size(recette) < 3000000)
);
create table admins(id uuid primary key references auth.users on delete cascade);
alter table propositions enable row level security;
alter table admins enable row level security;

create policy "se voir admin" on admins for select to authenticated using (id = auth.uid());
create policy "proposer" on propositions for insert to anon, authenticated with check (statut = 'attente');
create policy "lire les validees" on propositions for select to anon, authenticated using (statut = 'validee');
create policy "admin" on propositions for all to authenticated
 using (exists(select 1 from admins where id = auth.uid()))
 with check (exists(select 1 from admins where id = auth.uid()));

grant insert, select on propositions to anon;
grant insert, select, update, delete on propositions to authenticated;
grant select on admins to authenticated;

-- Ensuite : crée ton compte (Authentication > Users > Add user), puis remplace l'adresse ci-dessous.
-- insert into admins select id from auth.users where email = 'TON_ADRESSE';
