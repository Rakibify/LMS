ALTER TABLE courses DROP CONSTRAINT IF EXISTS courses_instructor_id_fkey;
ALTER TABLE courses ADD CONSTRAINT courses_instructor_id_fkey FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE SET NULL;
