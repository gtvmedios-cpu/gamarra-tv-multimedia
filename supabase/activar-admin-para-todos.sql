-- GAMARRA TV MULTIMEDIA
-- Convierte en administradores a todos los perfiles actuales y futuros.
-- Ejecutar UNA SOLA VEZ en Supabase > SQL Editor.
-- Esta migración corresponde al esquema de este proyecto, que usa profiles.rol.

begin;

-- Evita aplicar silenciosamente esta migración sobre un esquema diferente.
do $$
begin
  if to_regclass('public.profiles') is null then
    raise exception 'No existe public.profiles. Revisa primero el esquema de Supabase.';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'rol'
  ) then
    raise exception 'No existe la columna public.profiles.rol. Este proyecto espera la columna rol (no role). Revisa el esquema antes de continuar.';
  end if;
end $$;

-- Los perfiles existentes quedan como admin y los nuevos lo heredan por defecto.
alter table public.profiles alter column rol set default 'admin';
update public.profiles set rol = 'admin' where rol is distinct from 'admin';

-- Crea perfiles que pudieran faltar para usuarios ya existentes en Auth.
insert into public.profiles (id, nombre, rol)
select u.id, coalesce(u.raw_user_meta_data->>'nombre', ''), 'admin'
from auth.users as u
left join public.profiles as p on p.id = u.id
where p.id is null
on conflict (id) do update set rol = 'admin';

-- Todo registro futuro en Supabase Auth obtiene perfil admin automáticamente.
create or replace function public.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre, rol)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', ''),
    'admin'
  )
  on conflict (id) do update set rol = 'admin';
  return new;
end;
$$;

-- Reemplaza el trigger de registro sin duplicarlo.
drop trigger if exists al_registrar_usuario on auth.users;
create trigger al_registrar_usuario
after insert on auth.users
for each row execute procedure public.crear_perfil();

commit;

-- Comprobación: debe mostrar cero filas que no sean admin.
select rol, count(*) as cantidad
from public.profiles
group by rol
order by rol;
