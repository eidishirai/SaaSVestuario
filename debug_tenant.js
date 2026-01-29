import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rzfcvnvgudyxxtmiesps.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ6ZmN2bnZndWR5eHh0bWllc3BzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTk5ODgsImV4cCI6MjA4NTA5NTk4OH0.ycDJE2GtPujjhNjotr9Kjbv6I-xIqcZMdKONCMgmIuw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase
    .from('tenants')
    .select('*');

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('All Tenants Data:', JSON.stringify(data, null, 2));
  }
}

check();
