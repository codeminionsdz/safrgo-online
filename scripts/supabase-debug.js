const { createClient } = require('@supabase/supabase-js')

const url = 'https://blhspmwoahtpmzqkujhg.supabase.co'
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODA3NTQ4MCwiZXhwIjoyMDgzNjUxNDgwfQ.kKsHf2sH1q2hDFikVdg25A6OjOtFeG06PL7i-hP5jQs'

const supabase = createClient(url, key)

async function run() {
  const { data, error } = await supabase.from('profiles').select('id, email, role, name').limit(20)
  console.log('error:', error)
  console.log('data:', data)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
