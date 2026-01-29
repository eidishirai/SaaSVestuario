import pkg from 'pg';
const { Client } = pkg;

const connectionString = 'postgresql://postgres:30351574Ae$@db.rzfcvnvgudyxxtmiesps.supabase.co:5432/postgres';

async function migrate() {
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log('Connected to database');
    
    const query = `
      ALTER TABLE tenants 
      ADD COLUMN IF NOT EXISTS theme_id TEXT DEFAULT 'editorial', 
      ADD COLUMN IF NOT EXISTS theme_settings JSONB DEFAULT '{}';
    `;
    
    await client.query(query);
    console.log('Migration successful: columns added.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await client.end();
  }
}

migrate();
function alert(message: string) {
  throw new Error('Function not implemented.');
}
