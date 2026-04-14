-- Run this in Supabase SQL Editor to add the new columns.
-- Existing rows stay intact; new columns will be empty for them until edited.

alter table masterclasses add column if not exists host_location text;
alter table masterclasses add column if not exists duration text;
