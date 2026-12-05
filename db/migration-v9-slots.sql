-- v9: three daily lesson periods (morning / afternoon / evening) per enrollment. Additive and safe to run twice.
alter table ai_enrollments add column if not exists sched_slots jsonb;
