import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jinqphevhbkieiwzalyq.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppbnFwaGV2aGJraWVpd3phbHlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1MDI5MzYsImV4cCI6MjA5NjA3ODkzNn0.CAs8679EXSFUKBvxyy8sJeCJ9oYvVvgXxDikhzWJbyc';

// Using REST API or client.query won't work for arbitrary SQL via standard public anon key.
// But we have SUPABASE_URL. Let's see if there is a postgres connection string in .env
