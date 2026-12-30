-- saves a product and its child rows in one transaction, under the caller's RLS rights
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
    seo_title=r.seo_title, seo_description=r.seo_description
  where id = v_id;
  if not found then raise exception 'Product not found or not permitted'; end if;

  delete from product_categories where product_id = v_id;
  insert into product_categories select v_id, unnest(p_categories);
  delete from product_compatibility where product_id = v_id;
  insert into product_compatibility(product_id,make,model,year_from,year_to)
    select v_id, x->>'make', x->>'model', (x->>'year_from')::int, (x->>'year_to')::int from jsonb_array_elements(p_compat) x;
  delete from product_specifications where product_id = v_id;
  insert into product_specifications(product_id,label,value,sort_order)
    select v_id, x->>'label', x->>'value', n::int from jsonb_array_elements(p_specs) with ordinality as t(x,n);
  -- categories changed after the last products update, so rebuild the search text
  update products set name = name where id = v_id;
  return v_id;
end $$;
