-- Run this in Supabase SQL Editor to add the new columns to your existing table.
-- Your existing rows will stay safe; new columns will just be empty for them.

alter table masterclasses add column if not exists whats_covered text;
alter table masterclasses add column if not exists ideal_audience text;
alter table masterclasses add column if not exists enagic_depth text;
alter table masterclasses add column if not exists call_to_action text;
