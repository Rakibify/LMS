import fs from 'fs';
import pg from 'pg';

const client = new pg.Client({
  host: '2406:da18:e5c:b700:29da:9d17:fd9a:cb18',
  port: 5432,
  user: 'postgres',
  password: '@$8K-a$798*fRfQ',
  database: 'postgres',
});

async function run() {
  try {
    await client.connect();
    console.log("Connected to Supabase DB successfully!");
    const sql = fs.readFileSync('fix_enrollment_count.sql', 'utf8');
    await client.query(sql);
    console.log("SQL executed successfully! LMS tables are created.");
  } catch (err) {
    console.error("Error executing SQL:", err);
  } finally {
    await client.end();
  }
}
run();
