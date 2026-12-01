-- Bucket público "productos" para las fotos del catálogo (ya aplicado en Supabase).
-- URL pública de cada foto: https://<proyecto>.supabase.co/storage/v1/object/public/productos/<carpeta>/<archivo>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

-- Ver las fotos es público; solo los administradores pueden subir, reemplazar o borrar.
create policy "productos_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos' and (select public.is_admin()));
create policy "productos_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'productos' and (select public.is_admin()))
  with check (bucket_id = 'productos' and (select public.is_admin()));
create policy "productos_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'productos' and (select public.is_admin()));
create policy "productos_admin_select" on storage.objects for select to authenticated
  using (bucket_id = 'productos' and (select public.is_admin()));
