-- Track seeded/demo entities without altering core tables
CREATE TABLE IF NOT EXISTS public.seeded_entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  data_origin TEXT NOT NULL DEFAULT 'seeded',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seeded_entities_type_id ON public.seeded_entities(entity_type, entity_id);
