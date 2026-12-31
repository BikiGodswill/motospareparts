-- Catalogue (reference parts) vs inventory (parts in our possession), sources, vehicles, import.
-- Existing products stay "inventory".
alter table products
  add column listing text not null default 'inventory' check (listing in ('inventory','catalogue')),
  add column manufacturer text, add column oem_number text, add column product_type text;
alter table categories add column parent_id uuid references categories on delete set null;
alter table product_compatibility add column engine text, add column variant text;
alter table quote_requests
  add column request_type text check (request_type in ('in_stock','not_in_stock','catalogue')),
  add column sourcing text check (sourcing in ('in_inventory','other_source','to_source','unavailable'));

create table product_sources (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
  provider text not null, source_name text not null, source_url text, source_id text, license text,
  image_reuse boolean not null default false, imported_at timestamptz not null default now());
create table vehicles (
  id uuid primary key default gen_random_uuid(), make text not null, model text not null, year int not null check (year between 1885 and 2100),
  engine text not null default '', variant text not null default '', source text not null, created_at timestamptz default now());
create unique index on vehicles (lower(make), lower(model), year, lower(engine), lower(variant));
create index on product_sources (product_id);
create index on product_sources (source_name, source_id);
create index on categories (parent_id);

alter table product_sources enable row level security;
alter table vehicles enable row level security;
create policy staff_all on product_sources for all using (is_staff()) with check (is_staff());
create policy read_all on vehicles for select using (true);
create policy staff_write on vehicles for all using (is_staff()) with check (is_staff());

-- part numbers compare without spaces, dashes or case
create or replace function norm_code(t text) returns text language sql immutable as
$$ select nullif(lower(regexp_replace(coalesce(t,''), '[^a-zA-Z0-9]', '', 'g')), '') $$;
create index on products (norm_code(part_number));
create index on products (norm_code(oem_number));
create index on products (lower(name));
create index on products (listing);

create or replace function make_slug(t text) returns text language sql immutable as
$$ select trim(both '-' from left(regexp_replace(lower(coalesce(t,'')), '[^a-z0-9]+', '-', 'g'), 70)) $$;

create or replace function refresh_product_search(p_id uuid) returns void language sql security definer set search_path=public as $$
  update products p set search_text = lower(concat_ws(' ', p.name, p.sku, p.part_number, p.oem_number, norm_code(p.part_number), norm_code(p.oem_number),
    p.manufacturer, p.product_type, array_to_string(p.tags,' '),
    (select name from brands where id = p.brand_id),
    (select string_agg(concat_ws(' ', c.name, up.name),' ') from product_categories pc join categories c on c.id = pc.category_id
       left join categories up on up.id = c.parent_id where pc.product_id = p.id),
    (select string_agg(concat_ws(' ', make, model, year_from, year_to, engine, variant),' ') from product_compatibility where product_id = p.id)))
  where p.id = p_id $$;
drop trigger s_products on products;
create trigger s_products after insert or update of name, sku, part_number, oem_number, manufacturer, product_type, tags, brand_id on products
  for each row execute function trg_product_search();

-- same signature as before: a category now includes its subcategories, and stock filters only apply to inventory
create or replace function search_products(
  p_q text default null, p_category text default null, p_brand text default null, p_make text default null,
  p_model text default null, p_year int default null, p_min numeric default null, p_max numeric default null,
  p_stock text default null, p_condition text default null)
returns setof products language sql stable as $$
  select p.* from products p
  where p.is_published and p.archived_at is null
    and (p_q is null or not exists (
      select 1 from unnest(string_to_array(lower(trim(p_q)),' ')) t
      where t <> '' and position(t in p.search_text) = 0))
    and (p_category is null or exists (select 1 from product_categories pc join categories c on c.id=pc.category_id
      left join categories up on up.id=c.parent_id where pc.product_id=p.id and (c.slug=p_category or up.slug=p_category)))
    and (p_brand is null or exists (select 1 from brands b where b.id=p.brand_id and b.slug=p_brand))
    and ((p_make is null and p_model is null and p_year is null) or exists (
      select 1 from product_compatibility v where v.product_id=p.id
        and (p_make is null or lower(v.make)=lower(p_make))
        and (p_model is null or lower(v.model)=lower(p_model))
        and (p_year is null or p_year between coalesce(v.year_from,v.year_to,p_year) and coalesce(v.year_to,v.year_from,p_year))))
    and (p_min is null or p.effective_price >= p_min)
    and (p_max is null or p.effective_price <= p_max)
    and (p_stock is null or (p_stock = 'catalogue' and p.listing = 'catalogue') or (p.listing = 'inventory' and p.stock_status = p_stock))
    and (p_condition is null or p.condition = p_condition)
$$;

create or replace function fitment_options() returns json language sql stable as $$
  select json_build_object(
    'makes', coalesce((select json_agg(distinct make) from product_compatibility), '[]'),
    'models', coalesce((select json_agg(distinct model) from product_compatibility where model is not null), '[]')) $$;

-- the database decides what kind of request a quote is, never the browser
create or replace function set_request_type() returns trigger language plpgsql security definer set search_path=public as $$
begin
  new.request_type := (select case when listing = 'catalogue' then 'catalogue'
    when stock_status = 'in_stock' then 'in_stock' else 'not_in_stock' end from products where id = new.product_id);
  return new;
end $$;
create trigger quote_type before insert on quote_requests for each row execute function set_request_type();

create or replace function save_product(p_id uuid, p_data jsonb, p_categories uuid[], p_compat jsonb, p_specs jsonb)
returns uuid language plpgsql security invoker set search_path=public as $$
declare v_id uuid := p_id; r products;
begin
  r := jsonb_populate_record(null::products, p_data);
  if v_id is null then
    insert into products(name,slug) values (r.name, r.slug) returning id into v_id;
  end if;
  update products set name=r.name, slug=r.slug, brand_id=r.brand_id, sku=r.sku, part_number=r.part_number, price=r.price,
    sale_price=r.sale_price, currency=r.currency, stock_status=r.stock_status, condition=r.condition, description=r.description,
    notes=r.notes, location=r.location, tags=coalesce(r.tags,'{}'), is_published=r.is_published, is_featured=r.is_featured,
    seo_title=r.seo_title, seo_description=r.seo_description, listing=coalesce(r.listing, listing),
    manufacturer=r.manufacturer, oem_number=r.oem_number, product_type=r.product_type
  where id = v_id;
  if not found then raise exception 'Product not found or not permitted'; end if;

  delete from product_categories where product_id = v_id;
  insert into product_categories select v_id, unnest(p_categories);
  delete from product_compatibility where product_id = v_id;
  insert into product_compatibility(product_id,make,model,year_from,year_to,engine,variant)
    select v_id, x->>'make', x->>'model', (x->>'year_from')::int, (x->>'year_to')::int, x->>'engine', x->>'variant' from jsonb_array_elements(p_compat) x;
  delete from product_specifications where product_id = v_id;
  insert into product_specifications(product_id,label,value,sort_order)
    select v_id, x->>'label', x->>'value', n::int from jsonb_array_elements(p_specs) with ordinality as t(x,n);
  update products set name = name where id = v_id;
  return v_id;
end $$;

-- Imports a batch as unpublished catalogue drafts. p_dry = true reports what would happen and writes nothing.
create or replace function import_catalogue(p_rows jsonb, p_source jsonb, p_dry boolean default true)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare
  r jsonb; n int := 0; results jsonb := '[]'; v_name text; v_brand text; v_brand_id uuid; v_cat uuid; v_parent uuid;
  v_part text; v_oem text; v_maker text; v_id uuid; v_dup uuid; v_slug text; v_base text; i int;
begin
  if not is_staff() then raise exception 'Not permitted' using errcode = '42501'; end if;
  if coalesce(trim(p_source->>'name'),'') = '' then raise exception 'A source name is required'; end if;
  if jsonb_array_length(p_rows) > 500 then raise exception 'At most 500 rows per batch'; end if;
  begin
    for r in select * from jsonb_array_elements(p_rows) loop
      n := n + 1;
      begin
        v_name := nullif(trim(r->>'name'),''); v_brand := nullif(trim(r->>'brand'),''); v_maker := nullif(trim(r->>'manufacturer'),'');
        v_part := norm_code(r->>'part_number'); v_oem := norm_code(r->>'oem_number');
        if v_name is null then raise exception 'Product name is missing'; end if;
        if coalesce(v_brand, v_maker) is null then raise exception 'Brand or manufacturer is missing'; end if;
        if nullif(trim(r->>'category'),'') is null then raise exception 'Category is missing'; end if;
        v_brand := coalesce(v_brand, v_maker);
        v_brand_id := (select id from brands where lower(name) = lower(v_brand) or slug = make_slug(v_brand) limit 1);

        v_dup := null;
        if nullif(r->>'source_id','') is not null then
          select product_id into v_dup from product_sources where source_name = p_source->>'name' and source_id = r->>'source_id' limit 1;
        end if;
        -- a shared part or OE number only counts when the brand matches or is unknown: aftermarket brands reuse OE numbers
        if v_dup is null then
          select id into v_dup from products p where
               (v_part is not null and norm_code(p.part_number) = v_part and (p.brand_id is null or p.brand_id = v_brand_id))
            or (v_oem is not null and norm_code(p.oem_number) = v_oem and (p.brand_id is null or p.brand_id = v_brand_id))
            or (lower(p.name) = lower(v_name) and (p.brand_id = v_brand_id or lower(p.manufacturer) = lower(v_maker))
                and (v_part is null or p.part_number is null or norm_code(p.part_number) = v_part))
          limit 1;
        end if;
        if v_dup is not null then
          results := results || jsonb_build_object('row', n, 'status', 'duplicate', 'name', v_name);
          continue;
        end if;

        if v_brand_id is null then
          insert into brands(name, slug) values (v_brand, coalesce(nullif(make_slug(v_brand),''), 'brand-' || left(gen_random_uuid()::text,8))) returning id into v_brand_id;
        end if;
        select id into v_parent from categories where lower(name) = lower(trim(r->>'category')) or slug = make_slug(r->>'category') limit 1;
        if v_parent is null then raise exception 'Unknown category "%": add it under Categories, or map to an existing one', r->>'category'; end if;
        v_cat := v_parent;
        if nullif(trim(r->>'subcategory'),'') is not null then
          select id into v_cat from categories where parent_id = v_parent and (lower(name) = lower(trim(r->>'subcategory')) or slug = make_slug(r->>'subcategory')) limit 1;
          if v_cat is null then raise exception 'Unknown subcategory "%"', r->>'subcategory'; end if;
        end if;

        v_base := coalesce(nullif(make_slug(concat_ws(' ', v_name, r->>'part_number')),''), 'part');
        v_slug := v_base; i := 1;
        while exists(select 1 from products where slug = v_slug) loop i := i + 1; v_slug := v_base || '-' || i; end loop;

        insert into products(name, slug, listing, brand_id, manufacturer, part_number, oem_number, product_type, description,
          condition, price, currency, tags, seo_title, seo_description, is_published)
        values (left(v_name,160), v_slug, 'catalogue', v_brand_id, v_maker, nullif(r->>'part_number',''), nullif(r->>'oem_number',''),
          nullif(r->>'product_type',''), nullif(r->>'description',''), nullif(r->>'condition',''), (r->>'price')::numeric,
          nullif(upper(r->>'currency'),''), coalesce((select array_agg(x) from jsonb_array_elements_text(r->'tags') x), '{}'),
          nullif(left(r->>'seo_title',70),''), nullif(left(r->>'seo_description',170),''), false)
        returning id into v_id;
        insert into product_categories values (v_id, v_cat);
        insert into product_compatibility(product_id,make,model,year_from,year_to,engine,variant)
          select v_id, x->>'make', x->>'model', (x->>'year_from')::int, (x->>'year_to')::int, x->>'engine', x->>'variant'
          from jsonb_array_elements(coalesce(r->'compat','[]')) x;
        insert into product_specifications(product_id,label,value,sort_order)
          select v_id, x->>'label', x->>'value', k::int from jsonb_array_elements(coalesce(r->'specs','[]')) with ordinality t(x,k);
        insert into product_sources(product_id, provider, source_name, source_url, source_id, license, image_reuse)
          values (v_id, coalesce(p_source->>'provider','file'), p_source->>'name', coalesce(nullif(r->>'source_url',''), nullif(p_source->>'url','')),
            nullif(r->>'source_id',''), nullif(p_source->>'license',''), coalesce((p_source->>'image_reuse')::boolean, false));
        update products set name = name where id = v_id; -- rebuild search text now the children exist
        results := results || jsonb_build_object('row', n, 'status', 'new', 'name', v_name, 'id', v_id);
      exception when others then
        results := results || jsonb_build_object('row', n, 'status', 'error', 'name', r->>'name', 'message', sqlerrm);
      end;
    end loop;
    if p_dry then raise exception using errcode = 'P0099'; end if;
  exception when sqlstate 'P0099' then null; -- undo the dry run, keep the report
  end;
  return results;
end $$;
revoke all on function import_catalogue from public, anon;
grant execute on function import_catalogue to authenticated;

do $$ declare t text; begin
  foreach t in array array['product_sources','vehicles'] loop
    execute format('create trigger audit after insert or update or delete on %I for each row execute function write_audit()', t);
  end loop;
end $$;
grant select, insert, update, delete on product_sources, vehicles to anon, authenticated; -- rows are still guarded by RLS

-- ---------- category tree (editable in Admin > Categories) ----------
insert into categories(name,slug,sort_order) values
  ('Engine Parts','engine-parts',1),
  ('Transmission','transmission',2),
  ('Braking','braking',3),
  ('Suspension','suspension',4),
  ('Exhaust','exhaust',5),
  ('Electrical','electrical',6),
  ('Cooling','cooling',7),
  ('Body & Exterior','body-exterior',8),
  ('Wheels & Tires','wheels-tires',9),
  ('Accessories','accessories',10)
on conflict (slug) do nothing;
insert into categories(name,slug,sort_order,parent_id)
select v.name, v.slug, v.ord, p.id from (values
  ('Pistons','pistons',101,'engine-parts'),
  ('Cylinder Components','cylinder-components',102,'engine-parts'),
  ('Crankshaft Components','crankshaft-components',103,'engine-parts'),
  ('Bearings','bearings',104,'engine-parts'),
  ('Gaskets','gaskets',105,'engine-parts'),
  ('Seals','seals',106,'engine-parts'),
  ('Clutch Components','clutch-components',201,'transmission'),
  ('Gearbox Components','gearbox-components',202,'transmission'),
  ('Chains','chains',203,'transmission'),
  ('Sprockets','sprockets',204,'transmission'),
  ('Brake Discs','brake-discs',301,'braking'),
  ('Brake Pads','brake-pads',302,'braking'),
  ('Brake Calipers','brake-calipers',303,'braking'),
  ('Master Cylinders','master-cylinders',304,'braking'),
  ('Brake Lines','brake-lines',305,'braking'),
  ('Rear Shocks','rear-shocks',401,'suspension'),
  ('Fork Components','fork-components',402,'suspension'),
  ('Springs','springs',403,'suspension'),
  ('Linkages','linkages',404,'suspension'),
  ('Exhaust Systems','exhaust-systems',501,'exhaust'),
  ('Headers','headers',502,'exhaust'),
  ('Silencers','silencers',503,'exhaust'),
  ('Mufflers','mufflers',504,'exhaust'),
  ('Alternators','alternators',601,'electrical'),
  ('Starters','starters',602,'electrical'),
  ('Regulators','regulators',603,'electrical'),
  ('Sensors','sensors',604,'electrical'),
  ('Ignition Components','ignition-components',605,'electrical'),
  ('Wiring','wiring',606,'electrical'),
  ('Radiators','radiators',701,'cooling'),
  ('Cooling Fans','cooling-fans',702,'cooling'),
  ('Hoses','hoses',703,'cooling'),
  ('Thermostats','thermostats',704,'cooling'),
  ('Fairings','fairings',801,'body-exterior'),
  ('Mirrors','mirrors',802,'body-exterior'),
  ('Seats','seats',803,'body-exterior'),
  ('Fuel Tanks','fuel-tanks',804,'body-exterior'),
  ('Footrests','footrests',805,'body-exterior'),
  ('Wheels','wheels',901,'wheels-tires'),
  ('Rims','rims',902,'wheels-tires'),
  ('Tires','tires',903,'wheels-tires'),
  ('Wheel Components','wheel-components',904,'wheels-tires'),
  ('Performance Parts','performance-parts',1001,'accessories'),
  ('Lighting','lighting',1002,'accessories'),
  ('Controls','controls',1003,'accessories'),
  ('Other Accessories','other-accessories',1004,'accessories')
) v(name,slug,ord,parent) join categories p on p.slug = v.parent
on conflict (slug) do nothing;
