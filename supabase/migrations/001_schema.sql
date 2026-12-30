create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ---------- staff ----------
create type staff_role as enum ('super_admin','admin','editor');
create table profiles (id uuid primary key references auth.users on delete cascade, full_name text, email text, created_at timestamptz default now());
create table admin_users (user_id uuid primary key references profiles(id) on delete cascade, role staff_role not null default 'editor', created_at timestamptz default now());

create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,email) values (new.id,new.email) on conflict do nothing; return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- true when the signed-in user holds one of the listed roles
create or replace function has_role(variadic roles staff_role[]) returns boolean
language sql stable security definer set search_path=public as
$$ select exists(select 1 from admin_users where user_id = auth.uid() and role = any(roles)) $$;
create or replace function is_staff() returns boolean language sql stable security definer set search_path=public as
$$ select has_role('super_admin','admin','editor') $$;
create or replace function is_manager() returns boolean language sql stable security definer set search_path=public as
$$ select has_role('super_admin','admin') $$;

-- ---------- catalogue ----------
create table categories (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  description text, image_url text, sort_order int not null default 0, seo_title text, seo_description text,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table brands (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  logo_url text, description text, country text, website text, seo_title text, seo_description text,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table products (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  brand_id uuid references brands on delete set null, sku text unique, part_number text,
  price numeric(12,2) check (price >= 0), sale_price numeric(12,2) check (sale_price >= 0),
  effective_price numeric(12,2) generated always as (coalesce(sale_price, price)) stored,
  currency text check (currency ~ '^[A-Z]{3}$'),
  stock_status text not null default 'in_stock' check (stock_status in ('in_stock','out_of_stock','on_order')),
  condition text check (condition in ('new','used','refurbished')),
  description text, notes text, location text, tags text[] not null default '{}',
  is_published boolean not null default false, is_featured boolean not null default false,
  archived_at timestamptz, seo_title text, seo_description text, search_text text not null default '',
  created_at timestamptz default now(), updated_at timestamptz default now());
create table product_categories (product_id uuid references products on delete cascade, category_id uuid references categories on delete cascade, primary key (product_id, category_id));
create table product_compatibility (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
  make text not null, model text, year_from int, year_to int, check (year_to is null or year_from is null or year_to >= year_from));
create table product_specifications (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
  label text not null, value text not null, sort_order int not null default 0);
create table product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade,
  path text not null unique, url text not null, alt text, caption text, width int, height int,
  blur_data_url text, position int not null default 0, created_at timestamptz default now());

-- ---------- content ----------
create table gallery_images (
  id uuid primary key default gen_random_uuid(), image_url text not null, alt text, caption text,
  category text, width int, height int, sort_order int not null default 0, created_at timestamptz default now(), updated_at timestamptz default now());
create table blog_categories (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, created_at timestamptz default now(), updated_at timestamptz default now());
create table blog_posts (
  id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique, excerpt text, body text,
  cover_url text, category_id uuid references blog_categories on delete set null,
  is_published boolean not null default false, published_at timestamptz, seo_title text, seo_description text,
  created_at timestamptz default now(), updated_at timestamptz default now());

-- ---------- settings ----------
create table site_settings (
  id int primary key default 1 check (id = 1),
  business_name text not null default 'Motorcycle Parts & Accessories',
  category_label text not null default 'Automotive Parts Store',
  email text not null default 'motorcyclepart@gmail.com',
  location text not null default 'Maryland City, MD 20724, USA',
  markets text not null default 'Mexico, United Kingdom, United States, France, Italy, Germany',
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  whatsapp text, messenger_url text, facebook_url text, instagram_url text, youtube_url text,
  business_hours text, logo_url text, favicon_url text, hero_image_url text,
  seo_title text, seo_description text, about_body text, faq_body text, privacy_body text, terms_body text,
  updated_at timestamptz default now());
create table private_settings (
  id int primary key default 1 check (id = 1),
  quote_recipient text, sender_name text, sender_email text, response_notice text,
  updated_at timestamptz default now());
insert into site_settings(id) values (1);
insert into private_settings(id) values (1);
create table seo_settings (id uuid primary key default gen_random_uuid(), path text not null unique, title text, description text, created_at timestamptz default now(), updated_at timestamptz default now());
create table redirects (id uuid primary key default gen_random_uuid(), from_path text not null unique check (from_path like '/%'), to_path text not null check (to_path like '/%' and to_path not like '//%'), created_at timestamptz default now(), updated_at timestamptz default now());

-- ---------- quotes ----------
create table quote_requests (
  id uuid primary key default gen_random_uuid(), product_id uuid references products on delete set null,
  customer_name text not null, customer_email text not null, customer_phone text not null, customer_message text not null,
  product_name_snapshot text, product_price_snapshot numeric(12,2), currency_snapshot text, product_sku_snapshot text,
  product_url_snapshot text,
  status text not null default 'new' check (status in ('new','contacted','in_progress','quoted','completed','cancelled')),
  email_status text not null default 'pending' check (email_status in ('pending','sent','failed')),
  email_error text, idempotency_key uuid unique, archived_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table audit_logs (id bigint generated always as identity primary key, actor uuid, action text not null, table_name text not null, record_id text, created_at timestamptz default now());

-- ---------- rate limiting ----------
create table rate_limits (key text primary key, hits int not null, window_start timestamptz not null);
create or replace function hit_rate_limit(p_key text, p_max int, p_window int) returns boolean
language plpgsql security definer set search_path=public as $$
declare n int;
begin
  insert into rate_limits values (p_key, 1, now())
  on conflict (key) do update set
    hits = case when rate_limits.window_start < now() - make_interval(secs => p_window) then 1 else rate_limits.hits + 1 end,
    window_start = case when rate_limits.window_start < now() - make_interval(secs => p_window) then now() else rate_limits.window_start end
  returning hits into n;
  return n <= p_max;
end $$;
revoke all on function hit_rate_limit from public, anon, authenticated;

-- ---------- search ----------
create or replace function refresh_product_search(p_id uuid) returns void language sql security definer set search_path=public as $$
  update products p set search_text = lower(concat_ws(' ', p.name, p.sku, p.part_number, array_to_string(p.tags,' '),
    (select name from brands where id = p.brand_id),
    (select string_agg(c.name,' ') from product_categories pc join categories c on c.id = pc.category_id where pc.product_id = p.id),
    (select string_agg(concat_ws(' ', make, model, year_from, year_to),' ') from product_compatibility where product_id = p.id)))
  where p.id = p_id $$;
revoke all on function refresh_product_search from public, anon, authenticated;

create or replace function trg_product_search() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_table_name = 'products' then perform refresh_product_search(new.id);
  elsif tg_table_name = 'brands' then perform refresh_product_search(id) from products where brand_id = new.id;
  elsif tg_table_name = 'categories' then perform refresh_product_search(product_id) from product_categories where category_id = new.id;
  elsif tg_op = 'DELETE' then perform refresh_product_search(old.product_id);
  else perform refresh_product_search(new.product_id);
  end if;
  return null;
end $$;
create trigger s_products after insert or update of name, sku, part_number, tags, brand_id on products for each row execute function trg_product_search();
create trigger s_brands after update of name on brands for each row execute function trg_product_search();
create trigger s_categories after update of name on categories for each row execute function trg_product_search();
create trigger s_pc after insert or delete on product_categories for each row execute function trg_product_search();
create trigger s_compat after insert or update or delete on product_compatibility for each row execute function trg_product_search();

-- catalogue query: runs with the caller's rights, and only ever returns live products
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
    and (p_category is null or exists (select 1 from product_categories pc join categories c on c.id=pc.category_id where pc.product_id=p.id and c.slug=p_category))
    and (p_brand is null or exists (select 1 from brands b where b.id=p.brand_id and b.slug=p_brand))
    and ((p_make is null and p_model is null and p_year is null) or exists (
      select 1 from product_compatibility v where v.product_id=p.id
        and (p_make is null or lower(v.make)=lower(p_make))
        and (p_model is null or lower(v.model)=lower(p_model))
        and (p_year is null or p_year between coalesce(v.year_from,v.year_to,p_year) and coalesce(v.year_to,v.year_from,p_year))))
    and (p_min is null or p.effective_price >= p_min)
    and (p_max is null or p.effective_price <= p_max)
    and (p_stock is null or p.stock_status = p_stock)
    and (p_condition is null or p.condition = p_condition)
$$;

-- ---------- housekeeping ----------
create or replace function touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create or replace function write_audit() returns trigger language plpgsql security definer set search_path=public as $$
declare r jsonb;
begin
  r := to_jsonb(case when tg_op='DELETE' then old else new end);
  if auth.uid() is not null then
    insert into audit_logs(actor,action,table_name,record_id) values (auth.uid(), tg_op, tg_table_name, coalesce(r->>'id', r->>'user_id'));
  end if;
  return null;
end $$;
create or replace function redirect_old_slug() returns trigger language plpgsql security definer set search_path=public as $$
begin
  delete from redirects where from_path = '/products/' || new.slug;
  update redirects set to_path = '/products/' || new.slug where to_path = '/products/' || old.slug;
  insert into redirects(from_path,to_path) values ('/products/'||old.slug, '/products/'||new.slug)
    on conflict (from_path) do update set to_path = excluded.to_path;
  return null;
end $$;
create trigger r_products after update of slug on products for each row when (old.slug is distinct from new.slug) execute function redirect_old_slug();

do $$ declare t text; begin
  foreach t in array array['categories','brands','products','gallery_images','blog_categories','blog_posts','site_settings','private_settings','seo_settings','redirects','quote_requests'] loop
    execute format('create trigger touch before update on %I for each row execute function touch_updated_at()', t);
  end loop;
  foreach t in array array['categories','brands','products','product_images','gallery_images','blog_posts','site_settings','private_settings','quote_requests','admin_users','redirects'] loop
    execute format('create trigger audit after insert or update or delete on %I for each row execute function write_audit()', t);
  end loop;
end $$;

-- ---------- indexes ----------
create index on products (brand_id);
create index on products (created_at desc) where is_published and archived_at is null;
create index on products (effective_price);
create index on products using gin (search_text gin_trgm_ops);
create index on product_categories (category_id);
create index on product_compatibility (product_id);
create index on product_compatibility (lower(make), lower(model));
create index on product_specifications (product_id);
create index on product_images (product_id, position);
create index on quote_requests (status, created_at desc);
create index on blog_posts (published_at desc) where is_published;

-- ---------- row level security ----------
do $$ declare t text; begin
  foreach t in array array['profiles','admin_users','categories','brands','products','product_categories','product_compatibility','product_specifications','product_images','gallery_images','blog_categories','blog_posts','site_settings','private_settings','seo_settings','redirects','quote_requests','audit_logs','rate_limits'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  -- public reference content: anyone reads, staff write
  foreach t in array array['categories','brands','gallery_images','blog_categories','seo_settings','redirects'] loop
    execute format('create policy read_all on %I for select using (true)', t);
    execute format('create policy staff_write on %I for all using (is_staff()) with check (is_staff())', t);
  end loop;
  -- product children follow the visibility of their product
  foreach t in array array['product_categories','product_compatibility','product_specifications','product_images'] loop
    execute format('create policy read_live on %I for select using (exists(select 1 from products p where p.id = product_id and p.is_published and p.archived_at is null))', t);
    execute format('create policy staff_all on %I for all using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;

create policy read_live on products for select using (is_published and archived_at is null);
create policy staff_read on products for select using (is_staff());
create policy staff_insert on products for insert with check (is_staff());
create policy staff_update on products for update using (is_staff()) with check (is_staff());
create policy manager_delete on products for delete using (is_manager());
create policy read_live on blog_posts for select using (is_published and published_at <= now());
create policy staff_all on blog_posts for all using (is_staff()) with check (is_staff());
create policy read_all on site_settings for select using (true);
create policy manager_write on site_settings for update using (is_manager()) with check (is_manager());
create policy manager_all on private_settings for all using (is_manager()) with check (is_manager());
create policy manager_all on quote_requests for all using (is_manager()) with check (is_manager());
create policy own_or_manager on profiles for select using (id = auth.uid() or is_manager());
create policy own_or_super on admin_users for select using (user_id = auth.uid() or has_role('super_admin'));
create policy super_write on admin_users for all using (has_role('super_admin')) with check (has_role('super_admin'));
create policy manager_read on audit_logs for select using (is_manager());
