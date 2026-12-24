-- AAG Live Score: Rakip takım arşivi ve logo yükleme
-- Yalnızca mevcut aag_private şemasına ekleme yapar.
begin;
create table if not exists aag_private.opponent_logos (
  id uuid primary key default gen_random_uuid(),
  data_uri text not null,
  created_at timestamptz not null default clock_timestamp()
);
create table if not exists aag_private.opponents (
  id uuid primary key default gen_random_uuid(),
  name_key text unique not null,
  name text not null,
  short text not null,
  color text not null,
  logo_url text not null default '',
  updated_at timestamptz not null default clock_timestamp()
);
alter table aag_private.opponent_logos enable row level security;
alter table aag_private.opponents enable row level security;
revoke all on aag_private.opponent_logos, aag_private.opponents from public, anon, authenticated;

create or replace function public.aag_list_opponents(p_control uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from aag_private.matches where control_key=p_control) then
    raise exception 'Kumanda yetkisi gerekli';
  end if;
  return jsonb_build_object('teams',coalesce((
    select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'short',t.short,'color',t.color,'logo',t.logo_url) order by t.name)
    from aag_private.opponents t
  ),'[]'::jsonb));
end $$;

create or replace function public.aag_save_opponent(
  p_control uuid,p_name text,p_short text,p_color text,p_logo_url text,p_logo_data text
) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_logo text := coalesce(p_logo_url,''); v_id uuid; v_team aag_private.opponents%rowtype;
base_url constant text := 'https://usakademi.github.io/aag-live-score/logo/';
begin
  if not exists(select 1 from aag_private.matches where control_key=p_control) then raise exception 'Kumanda yetkisi gerekli'; end if;
  if p_name is null or length(btrim(p_name)) not between 1 and 40
     or p_short is null or length(btrim(p_short)) not between 1 and 6
     or p_color is null or p_color !~ '^#[0-9a-fA-F]{6}$'
     or length(v_logo)>1000 or (v_logo<>'' and v_logo not like 'https://%') then
    raise exception 'Geçersiz rakip takım bilgisi';
  end if;
  if coalesce(p_logo_data,'')<>'' then
    if length(p_logo_data)>45000 or p_logo_data !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' then
      raise exception 'Logo geçersiz veya çok büyük';
    end if;
    -- Kullanıcının yüklediği logo yalnızca görüntü olarak sunulur.
    insert into aag_private.opponent_logos(data_uri) values(p_logo_data) returning id into v_id;
    v_logo:=base_url||v_id::text;
  elsif v_logo like base_url||'%' then
    if not exists(select 1 from aag_private.opponent_logos where id::text=substring(v_logo from length(base_url)+1)) then raise exception 'Logo bulunamadı'; end if;
  end if;
  insert into aag_private.opponents(name_key,name,short,color,logo_url)
  values(lower(btrim(p_name)),btrim(p_name),upper(btrim(p_short)),p_color,v_logo)
  on conflict(name_key) do update set name=excluded.name,short=excluded.short,color=excluded.color,logo_url=excluded.logo_url,updated_at=clock_timestamp()
  returning * into v_team;
  return jsonb_build_object('id',v_team.id,'name',v_team.name,'short',v_team.short,'color',v_team.color,'logo',v_team.logo_url);
end $$;

create or replace function public.aag_read_opponent_logo(p_logo uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_data text;
begin
  select data_uri into v_data from aag_private.opponent_logos where id=p_logo;
  if not found then raise exception 'Logo bulunamadı'; end if;
  return jsonb_build_object('data',v_data);
end $$;

revoke all on function public.aag_list_opponents(uuid) from public, anon, authenticated;
revoke all on function public.aag_save_opponent(uuid,text,text,text,text,text) from public, anon, authenticated;
revoke all on function public.aag_read_opponent_logo(uuid) from public, anon, authenticated;
grant execute on function public.aag_list_opponents(uuid) to anon;
grant execute on function public.aag_save_opponent(uuid,text,text,text,text,text) to anon;
grant execute on function public.aag_read_opponent_logo(uuid) to anon;
commit;
notify pgrst, 'reload schema';
