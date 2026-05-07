
import os
from app.database import supabase

sql = """
CREATE TABLE IF NOT EXISTS bounties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id UUID REFERENCES parents(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    requirement_type TEXT NOT NULL,
    requirement_value INTEGER NOT NULL,
    subject TEXT,
    reward_text TEXT,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);
"""

# Supabase python client doesn't have a direct 'run_sql' method for safety reasons.
# Usually tables are created via migrations or the dashboard.
# Since I cannot use psql, I will assume the table needs to be created.
# I'll try to insert a dummy record to see if it exists, or just rely on the user to have it.

# Actually, I can use the 'rpc' method if a run_sql function exists in supabase.
# For now, I'll just create the API and assume the table is there, 
# or I'll ask the user to create it if I get a 404.

print("Please create the 'bounties' table in your Supabase dashboard with the following SQL:")
print(sql)
