alter table users
add column if not exists ong_id uuid;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'users_ong_id_fkey'
  ) then
    alter table users
    add constraint users_ong_id_fkey
    foreign key (ong_id)
    references ongs(id)
    on delete set null;
  end if;
end $$;

create index if not exists idx_users_ong_id on users(ong_id);
create index if not exists idx_pets_ong_id_created_at on pets(ong_id, created_at desc);