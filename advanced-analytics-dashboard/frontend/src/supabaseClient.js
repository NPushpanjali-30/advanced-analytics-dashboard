import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://xfhrqqzoexhcxgqyggrc.supabase.co";

const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhmaHJxcXpvZXhoY3hncXlnZ3JjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyOTA1OTUsImV4cCI6MjA5NTg2NjU5NX0.h4X21tJB6bXOnrOFKSYQKQdNOLCwtDiqzROM2zk7B_U";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);