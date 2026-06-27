-- ============================================================
-- AUTOMATIC COURSE ENROLLMENT TRIGGER
-- Run this in your Supabase SQL Editor (https://supabase.com)
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_order_enrollment()
RETURNS TRIGGER AS $$
DECLARE
  item_record record;
  course_id_val uuid;
BEGIN
  -- Check if order status is updated to 'delivered' or 'paid'
  IF (NEW.status = 'delivered' OR NEW.status = 'paid') AND NEW.user_id IS NOT NULL THEN
    
    -- 1. Try to get course_id from metadata first
    IF NEW.metadata ? 'course_id' THEN
      course_id_val := (NEW.metadata->>'course_id')::uuid;
      
      IF course_id_val IS NOT NULL THEN
        INSERT INTO public.course_enrollments (course_id, user_id, order_id)
        VALUES (course_id_val, NEW.user_id, NEW.id)
        ON CONFLICT (course_id, user_id) DO NOTHING;
      END IF;
    END IF;

    -- 2. Also check if course_id is embedded in the items array
    IF NEW.items IS NOT NULL AND jsonb_typeof(NEW.items) = 'array' THEN
      FOR item_record IN 
        SELECT (elem->>'course_id')::uuid AS cid 
        FROM jsonb_array_elements(NEW.items) AS elem
      LOOP
        IF item_record.cid IS NOT NULL THEN
          INSERT INTO public.course_enrollments (course_id, user_id, order_id)
          VALUES (item_record.cid, NEW.user_id, NEW.id)
          ON CONFLICT (course_id, user_id) DO NOTHING;
        END IF;
      END LOOP;
    END IF;

  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on public.orders
DROP TRIGGER IF EXISTS trigger_handle_order_enrollment ON public.orders;
CREATE TRIGGER trigger_handle_order_enrollment
AFTER INSERT OR UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.handle_order_enrollment();
