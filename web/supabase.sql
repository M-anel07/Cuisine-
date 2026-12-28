-- À coller une fois dans Supabase > SQL Editor.
create table profils(
 id uuid primary key references auth.users on delete cascade,
 pseudo text not null check (pseudo ~ '^[A-Za-z0-9_-]{3,20}$'),
 majeur boolean not null check (majeur),
 cree_le timestamptz not null default now()
);
create unique index pseudo_unique on profils (lower(pseudo));

create table recettes(
 id bigint generated always as identity primary key,
 auteur uuid not null default auth.uid() references profils on delete cascade,
 cree_le timestamptz not null default now(),
 statut text not null default 'attente' check (statut in ('attente','validee')),
 recette jsonb not null check (pg_column_size(recette) < 3000000)
);

create table admins(id uuid primary key references auth.users on delete cascade);

alter table profils enable row level security;
alter table recettes enable row level security;
alter table admins enable row level security;

create function est_admin() returns boolean language sql stable security definer set search_path = ''
 as $$ select exists(select 1 from public.admins where id = auth.uid()) $$;
-- limite les envois en masse : 5 recettes en attente par personne
create function peut_envoyer() returns boolean language sql stable security definer set search_path = ''
 as $$ select count(*) < 5 from public.recettes where auteur = auth.uid() and statut = 'attente' $$;
-- suppression du compte : efface aussi le profil et les recettes (cascade)
create function supprimer_mon_compte() returns void language sql security definer set search_path = ''
 as $$ delete from auth.users where id = auth.uid() $$;
revoke execute on function supprimer_mon_compte() from public, anon;
grant execute on function supprimer_mon_compte() to authenticated;

create policy "noms publics" on profils for select to anon, authenticated using (true);
create policy "créer son profil" on profils for insert to authenticated with check (id = auth.uid());

create policy "lire les validées" on recettes for select to anon, authenticated using (statut = 'validee');
create policy "lire les siennes" on recettes for select to authenticated using (auteur = auth.uid());
create policy "envoyer" on recettes for insert to authenticated
 with check (auteur = auth.uid() and statut = 'attente' and peut_envoyer());
create policy "retirer la sienne" on recettes for delete to authenticated using (auteur = auth.uid());
create policy "admin" on recettes for all to authenticated using (est_admin()) with check (est_admin());

create policy "se voir admin" on admins for select to authenticated using (id = auth.uid());

revoke all on profils, recettes, admins from anon, authenticated;
grant select on profils, recettes to anon;
grant select, insert on profils to authenticated;
grant select, insert, update, delete on recettes to authenticated;
grant select on admins to authenticated;

-- Après ta première connexion sur le site, remplace l'adresse puis exécute la ligne :
-- insert into admins select id from auth.users where email = 'TON_ADRESSE';
