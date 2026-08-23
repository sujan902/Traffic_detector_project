"""
API Dependencies and Data Store Singleton.
Maintains state for seed and dynamic runtime data in standalone execution mode.
"""

from app.seed.seed_data import get_demo_seed_store

# Global in-memory data store instance
DATA_STORE = get_demo_seed_store()

def get_db_store():
    return DATA_STORE
