\set ON_ERROR_STOP on
grant usage on schema public, auth to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

insert into auth.users values ('00000000-0000-0000-0000-000000000001','editor@test.dev'),
                              ('00000000-0000-0000-0000-000000000002','admin@test.dev');
insert into admin_users values ('00000000-0000-0000-0000-000000000001','editor', now()),
                               ('00000000-0000-0000-0000-000000000002','admin', now());
insert into brands(id,name,slug) values ('10000000-0000-0000-0000-000000000001','Yamaha','yamaha');
insert into products(id,name,slug,brand_id,price,is_published) values
  ('20000000-0000-0000-0000-000000000001','Rear Shock','rear-shock','10000000-0000-0000-0000-000000000001',120,true),
  ('20000000-0000-0000-0000-000000000002','Hidden Draft','draft',null,5,false);
insert into product_compatibility(product_id,make,model,year_from,year_to) values ('20000000-0000-0000-0000-000000000001','Yamaha','FZR600',1989,1999);
insert into quote_requests(product_id,customer_name,customer_email,customer_phone,customer_message,product_name_snapshot,product_price_snapshot)
  values ('20000000-0000-0000-0000-000000000001','J','j@x.io','+1555000000','hi','Rear Shock',120);

create function check_that(ok boolean, label text) returns void language plpgsql as
$$ begin if not coalesce(ok,false) then raise exception 'FAILED: %', label; end if; raise notice 'ok - %', label; end $$;

set role anon;
select check_that((select count(*) from products) = 1, 'visitors see only published products');
select check_that((select count(*) from quote_requests) = 0, 'visitors cannot read quotes');
select check_that((select count(*) from private_settings) = 0, 'visitors cannot read private settings');
select check_that((select count(*) from search_products(p_q => 'yamaha fzr600')) = 1, 'search matches brand and model');
select check_that((select count(*) from search_products(p_year => 1995)) = 1, 'year inside range matches');
select check_that((select count(*) from search_products(p_year => 2005)) = 0, 'year outside range excluded');
select check_that((select count(*) from search_products(p_max => 100)) = 0, 'price filter');
reset role;

set role authenticated;
select set_config('test.uid','00000000-0000-0000-0000-000000000001', false);
select check_that((select count(*) from products) = 2, 'editor sees drafts');
select check_that((select count(*) from quote_requests) = 0, 'editor cannot read quotes');
delete from products where slug = 'draft';
select check_that((select count(*) from products) = 2, 'editor cannot delete products');
select set_config('test.uid','00000000-0000-0000-0000-000000000002', false);
select check_that((select count(*) from quote_requests) = 1, 'admin reads quotes');
update products set name = 'Renamed', slug = 'renamed', price = 200 where slug = 'rear-shock';
select check_that((select product_name_snapshot = 'Rear Shock' and product_price_snapshot = 120 from quote_requests), 'quote snapshot survives product edits');
select check_that(exists(select 1 from redirects where from_path = '/products/rear-shock' and to_path = '/products/renamed'), 'old product URL redirects');
select check_that(exists(select 1 from audit_logs where table_name = 'products'), 'edits are audited');
reset role;

select check_that(hit_rate_limit('k',2,60) and hit_rate_limit('k',2,60) and not hit_rate_limit('k',2,60), 'rate limit blocks third hit');

insert into categories(id,name,slug) values ('30000000-0000-0000-0000-000000000001','Suspension','suspension');
set role authenticated;
select set_config('test.uid','00000000-0000-0000-0000-000000000001', false);
select save_product(null, '{"name":"Brake Pad","slug":"brake-pad","price":30,"stock_status":"in_stock","is_published":true,"is_featured":false,"tags":["sintered"]}',
  array['30000000-0000-0000-0000-000000000001']::uuid[], '[{"make":"Honda","model":"CBR","year_from":2000,"year_to":2004}]', '[{"label":"Material","value":"Sintered"}]') as new_id \gset
select check_that((select count(*) from search_products(p_q => 'suspension honda sintered')) = 1, 'editor creates a product with category, fitment and tags');
select save_product(:'new_id', '{"name":"Brake Pad Set","slug":"brake-pad","price":35,"stock_status":"in_stock","is_published":true,"is_featured":false}', '{}', '[]', '[]');
select check_that((select name = 'Brake Pad Set' and price = 35 from products where id = :'new_id'), 'editor edits a product');
select check_that((select count(*) from search_products(p_q => 'honda')) = 0, 'removed fitment leaves search');
reset role;
select set_config('test.uid','', false);
set role anon;
do $$ begin
  begin perform save_product(null, '{"name":"x","slug":"x"}', '{}', '[]', '[]'); raise exception 'FAILED: visitor saved a product';
  exception when insufficient_privilege then raise notice 'ok - visitors cannot save products'; end;
  begin perform hit_rate_limit('z',1,1); raise exception 'FAILED: visitor called rate limit';
  exception when insufficient_privilege then raise notice 'ok - visitors cannot call the rate limiter'; end;
end $$;
reset role;

set role authenticated;
select set_config('test.uid','00000000-0000-0000-0000-000000000001', false);
select save_product(null, '{"name":"No Price Part","slug":"no-price","price":null,"sale_price":null,"stock_status":"in_stock","is_published":true,"is_featured":false}', '{}', '[]', '[]') as free_id \gset
select check_that((select price is null and effective_price is null from products where id = :'free_id'), 'product saves and publishes without a price');
reset role;
