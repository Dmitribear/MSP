"""Supabase client — wraps supabase-py for use across the app."""
from __future__ import annotations

import os
from functools import lru_cache

from supabase import create_client, Client

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://phggrfblfvzbiyvsnhxg.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoZ2dyZmJsZnZ6Yml5dnNuaHhnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQ5NTI2OCwiZXhwIjoyMDk4MDcxMjY4fQ.JYJ1MEgx07XmM_lqJ25g4mGNWxVeMVNNPpYIo3NAHrs")


@lru_cache(maxsize=1)
def get_supabase() -> Client:
    return create_client(SUPABASE_URL, SUPABASE_KEY)
