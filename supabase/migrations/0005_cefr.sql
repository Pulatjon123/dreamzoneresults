-- Allow CEFR (Multilevel) results: final_score is the overall score out of 75, the level is worked out from it.
alter table public.students drop constraint if exists students_exam_type_check;
alter table public.students add constraint students_exam_type_check check (exam_type in ('IELTS', 'CEFR', 'SAT', 'Mathematics', 'General English'));
