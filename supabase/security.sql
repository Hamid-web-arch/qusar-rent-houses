-- ============================================================
-- Təhlükəsizlik yeniləməsi (dekabr 2026)
-- Supabase → SQL Editor → bu faylın hamısını yapışdırın → Run
-- Təkrar işə salmaq təhlükəsizdir.
-- ============================================================

-- 1) Rəylər: saytda rəy forması yoxdur, ona görə kənardan rəy yazmaq bağlanır.
--    (Rəy forması əlavə olunanda yenidən açılacaq.)
drop policy if exists "reviews: public insert" on reviews;
revoke insert on reviews from anon;

-- 2) Rezerv sorğuları: yalnız ağlabatan məlumat qəbul olunur.
--    Saytın açıq açarı ilə birbaşa bazaya yazmağa çalışan da bu qaydalardan keçməlidir.
drop policy if exists "bookings: public insert" on bookings;
create policy "bookings: public insert" on bookings for insert
  with check (
    status = 'new'
    and admin_note is null
    and check_in >= current_date
    and check_in <= current_date + 730            -- ən çox 2 il qabaq
    and check_out <= check_in + 60                -- ən çox 60 gecə
    and lang in ('az', 'ru')
    and exists (
      select 1 from houses h
      where h.id = house_id and h.is_published and guests <= h.capacity
    )
  );

-- 3) Spam qoruması: eyni nömrədən gündə 3-dən, ümumilikdə saatda 30-dan çox sorğu qəbul olunmur.
--    created_at həmişə serverin vaxtıdır (saxta tarixlə limiti keçmək olmasın).
create or replace function bookings_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  digits text := regexp_replace(new.phone, '\D', '', 'g');
begin
  if is_admin() then
    return new;
  end if;
  new.created_at := now();
  if (select count(*) from bookings where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if (select count(*) from bookings
      where regexp_replace(phone, '\D', '', 'g') = digits
        and created_at > now() - interval '1 day') >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists bookings_guard on bookings;
create trigger bookings_guard before insert on bookings
  for each row execute function bookings_guard();

-- 4) Şəkil anbarı: yalnız şəkil faylları, hər biri ən çox 15 MB.
update storage.buckets
set file_size_limit = 15728640,
    allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png']
where id = 'house-images';
