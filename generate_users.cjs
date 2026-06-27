const fs = require('fs');
const crypto = require('crypto');

const emails = fs.readFileSync('C:\\Users\\rakib\\Downloads\\emails.txt', 'utf8').split('\n').map(e => e.trim()).filter(e => e);
const courseId = '2a503e9d-a32a-4e1a-a4f7-98e88a4380a5';

let sql = '-- Auto-generated script to import 587 users and enroll them\nCREATE EXTENSION IF NOT EXISTS pgcrypto;\n\nDO $$\nDECLARE\n  new_user_id UUID;\nBEGIN\n';

emails.forEach(email => {
    const password = crypto.randomBytes(4).toString('hex');
    const userId = crypto.randomUUID();
    sql += `
  new_user_id := '${userId}'::uuid;
  BEGIN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated', '${email}',
      crypt('${password}', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()
    );
  EXCEPTION WHEN unique_violation THEN
    -- User already exists, fetch their ID
    SELECT id INTO new_user_id FROM auth.users WHERE email = '${email}';
  END;
  
  BEGIN
    INSERT INTO public.course_enrollments (user_id, course_id)
    VALUES (new_user_id, '${courseId}');
  EXCEPTION WHEN unique_violation THEN
    -- Already enrolled
  END;
`;
});

sql += '\nEND $$;\n';
fs.writeFileSync('C:\\Users\\rakib\\Downloads\\import_users.sql', sql);
console.log('SQL generated successfully at C:\\Users\\rakib\\Downloads\\import_users.sql');
