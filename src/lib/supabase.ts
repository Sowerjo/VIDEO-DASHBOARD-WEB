import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kacajhxcnpeqsyvxslzb.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImthY2FqaHhjbnBlcXN5dnhzbHpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNzgyOTQsImV4cCI6MjA3OTg1NDI5NH0.a8S5Tc78Fq9M34dMX3KDfihG1rRg5Ugzrb3e3ivnqcM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)