-- 011_wedding_banner_soften.sql
-- Remove urgent "Book flights early / fills fast" seed text since the wedding is April 10, 2028.
update public.wedding_site_banner
set
  message_en = 'Welcome to Allison & Ryan''s Panama Wedding (April 10, 2028)! Take your time exploring travel, hotels, and Panama guides — more details coming soon.',
  message_es = '¡Bienvenidos a la boda de Allison y Ryan en Panamá (10 de abril de 2028)! Explora viaje, hoteles y guías de Panamá sin prisa — pronto compartiremos más detalles.',
  updated_at = now()
where id = 1
  and message_en ilike '%Book flights early%';
