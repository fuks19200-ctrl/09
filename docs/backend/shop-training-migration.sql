-- Additive migration. Apply only after review and staging checks.
alter table public.production_orders add column if not exists shop_user_id uuid references auth.users(id) on delete set null;
create index if not exists production_orders_shop_user_idx on public.production_orders(shop_user_id,created_at desc) where shop_user_id is not null;
create or replace function public.accept_shop_training_application(p_id uuid,p_key text,p_name text,p_contact text,p_service text,p_description text,p_budget text,p_deadline text,p_user uuid)
returns jsonb language plpgsql security invoker set search_path to '' as $$
declare result jsonb; owner_id uuid;
begin
 if p_user is null then raise exception 'missing owner'; end if;
 if p_service not in ('Обучение MULTUM — индивидуальная программа','Обучение MULTUM — запись на курсы') then raise exception 'invalid service'; end if;
 result:=public.accept_production_order(p_id,p_key,p_name,p_contact,p_service,p_description,p_budget,p_deadline);
 if coalesce((result->>'limited')::boolean,false) then return result; end if;
 if coalesce((result->>'duplicate')::boolean,false) then
  select shop_user_id into owner_id from public.production_orders where queue_number=(result->>'number')::bigint and intake_key=p_key;
  if owner_id is distinct from p_user then raise exception 'owner mismatch'; end if;
 else
  update public.production_orders set shop_user_id=p_user where id=(result->>'id')::uuid and request_id=p_id and intake_key=p_key;
  if not found then raise exception 'missing order'; end if;
 end if;
 return result;
end;
$$;
revoke all on function public.accept_shop_training_application(uuid,text,text,text,text,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.accept_shop_training_application(uuid,text,text,text,text,text,text,text,uuid) to service_role;
-- Do not grant any additional access on production_orders.
