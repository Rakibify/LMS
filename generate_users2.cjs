const fs = require('fs');
const emails = fs.readFileSync('C:\\Users\\rakib\\Downloads\\emails.txt', 'utf8').split('\n').map(e => e.trim()).filter(e => e);
const courseId = '2a503e9d-a32a-4e1a-a4f7-98e88a4380a5';

const sql = `-- Create users and enroll them in a batch
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  email_list json := '${JSON.stringify(emails)}'::json;
  course_id uuid := '${courseId}'::uuid;
  current_email text;
  new_user_id uuid;
  random_password text;
BEGIN
  FOR i IN 0 .. json_array_length(email_list) - 1 LOOP
    current_email := email_list->>i;
    new_user_id := gen_random_uuid();
    random_password := encode(gen_random_bytes(4), 'hex'); -- random 8 char password
    
    -- Insert into auth.users
    BEGIN
      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, 
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at
      ) VALUES (
        '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated', current_email,
        crypt(random_password, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()
      );
    EXCEPTION WHEN unique_violation THEN
      -- User already exists, get their ID
      SELECT id INTO new_user_id FROM auth.users WHERE email = current_email;
    END;
    
    -- Insert enrollment
    BEGIN
      INSERT INTO public.course_enrollments (user_id, course_id)
      VALUES (new_user_id, course_id);
    EXCEPTION WHEN unique_violation THEN
      -- Already enrolled, ignore
    END;
  END LOOP;
END $$;
`;

fs.writeFileSync('C:\\Users\\rakib\\Downloads\\import_users_v2.sql', sql);
