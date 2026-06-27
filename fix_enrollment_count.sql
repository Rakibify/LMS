-- Create a function to get the exact count of enrollments for a specific course
-- SECURITY DEFINER allows it to bypass RLS so any user can see the total count
CREATE OR REPLACE FUNCTION get_course_enrollment_count(course_uuid UUID)
RETURNS integer AS $$
DECLARE
    total_count integer;
BEGIN
    SELECT COUNT(*)
    INTO total_count
    FROM public.course_enrollments
    WHERE course_id = course_uuid;

    RETURN total_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
