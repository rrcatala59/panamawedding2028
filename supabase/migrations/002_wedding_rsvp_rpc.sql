-- ============================================================================
-- Migration: 002_wedding_rsvp_rpc.sql
-- Project:   panamawedding2028.com (shared Supabase project: `expatlifepanama`)
-- Purpose:   Safely lets public guests submit/update their own RSVP (and
--            register in `wedding_guests` if new) without exposing SELECT on
--            `wedding_guests` or other guests' PII.
-- ============================================================================

create or replace function public.wedding_submit_rsvp(
  p_full_name text,
  p_email text,
  p_attending boolean,
  p_meal_choice text default null,
  p_dietary_notes text default null,
  p_flight_info text default null,
  p_phone_optional text default null,
  p_address_optional text default null,
  p_invite_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := trim(coalesce(p_full_name, ''));
  v_code text := nullif(trim(coalesce(p_invite_code, '')), '');
  v_guest_id uuid;
  v_rsvp_id uuid;
begin
  if v_name = '' or v_email = '' or position('@' in v_email) = 0 then
    raise exception 'Valid full name and email are required.';
  end if;

  -- 1. Match existing guest by invite_code (if provided) or lowercase email
  if v_code is not null then
    select id into v_guest_id
    from public.wedding_guests
    where invite_code = v_code
    limit 1;
  end if;

  if v_guest_id is null then
    select id into v_guest_id
    from public.wedding_guests
    where lower(email) = v_email
    limit 1;
  end if;

  -- 2. Register guest if not yet in wedding_guests, or update optional contact fields
  if v_guest_id is null then
    insert into public.wedding_guests (
      full_name,
      email,
      phone_optional,
      address_optional,
      invite_code
    )
    values (
      v_name,
      v_email,
      nullif(trim(coalesce(p_phone_optional, '')), ''),
      nullif(trim(coalesce(p_address_optional, '')), ''),
      coalesce(v_code, 'PW28-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)))
    )
    returning id into v_guest_id;
  else
    update public.wedding_guests
    set
      full_name = v_name,
      phone_optional = coalesce(nullif(trim(coalesce(p_phone_optional, '')), ''), phone_optional),
      address_optional = coalesce(nullif(trim(coalesce(p_address_optional, '')), ''), address_optional)
    where id = v_guest_id;
  end if;

  -- 3. Upsert RSVP row for this guest
  insert into public.wedding_rsvps (
    guest_id,
    attending,
    meal_choice,
    dietary_notes,
    flight_info
  )
  values (
    v_guest_id,
    p_attending,
    nullif(trim(coalesce(p_meal_choice, '')), ''),
    nullif(trim(coalesce(p_dietary_notes, '')), ''),
    nullif(trim(coalesce(p_flight_info, '')), '')
  )
  on conflict (guest_id) where event_id is null do update
  set
    attending = excluded.attending,
    meal_choice = excluded.meal_choice,
    dietary_notes = excluded.dietary_notes,
    flight_info = excluded.flight_info,
    updated_at = now()
  returning id into v_rsvp_id;

  return jsonb_build_object(
    'rsvp_id', v_rsvp_id,
    'attending', p_attending
  );
end;
$$;

revoke all on function public.wedding_submit_rsvp(text, text, boolean, text, text, text, text, text, text) from public;
grant execute on function public.wedding_submit_rsvp(text, text, boolean, text, text, text, text, text, text) to anon, authenticated;
