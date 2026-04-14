-- Run this in Supabase SQL Editor to upgrade to the new schema.
-- Your existing row will stay safe; the old enagic_depth value will be discarded
-- (you can re-pick Enagic topics for that row via the admin page or Supabase table editor).

alter table masterclasses add column if not exists enagic_topics text[];
alter table masterclasses drop column if exists enagic_depth;
