-- public image bucket: images only, 5 MB max, staff-only writes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy media_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and is_staff() and name ~ '^(products|library|content)/[a-z0-9-]+\.(webp|jpg|png|avif)$');
create policy media_staff_update on storage.objects for update to authenticated using (bucket_id = 'media' and is_staff());
create policy media_staff_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and is_staff());
create policy media_staff_select on storage.objects for select to authenticated using (bucket_id = 'media' and is_staff());
