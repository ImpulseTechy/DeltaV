-- =====================================================================
-- Delta V: remove the crossed-out "original" prices that came with the setup file.
-- Nothing shows the courses were ever sold at these prices.
-- Run in Supabase Dashboard > SQL Editor. Safe to re-run.
-- Only these exact values are cleared; any other original price is kept.
-- =====================================================================
update public.courses
set original_price = null
where (id, original_price) in (
  ('esp32-iot-fundamentals', 4999),
  ('embedded-systems-rtos', 5999),
  ('plc-industrial-automation', 4999)
);
