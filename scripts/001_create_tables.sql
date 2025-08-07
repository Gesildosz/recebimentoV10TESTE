-- Drop triggers if they exist to prevent "trigger already exists" error
DROP TRIGGER IF EXISTS set_vehicles_timestamp ON vehicles;
DROP TRIGGER IF EXISTS set_docks_timestamp ON docks;
DROP TRIGGER IF EXISTS set_occurrences_timestamp ON occurrences;
DROP TRIGGER IF EXISTS set_occurrence_items_timestamp ON occurrence_items;
DROP TRIGGER IF EXISTS set_documents_timestamp ON documents;

-- Drop tables if they exist, using CASCADE to remove dependent objects (like foreign keys)
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS occurrence_items CASCADE;
DROP TABLE IF EXISTS occurrences CASCADE;
DROP TABLE IF EXISTS docks CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;

-- Drop the update_timestamp function if it exists
DROP FUNCTION IF EXISTS update_timestamp();

-- Tabela para Veículos
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_plate TEXT NOT NULL,
  type TEXT NOT NULL, -- 'Seca', 'Resfriado', 'Congelado', 'Mista'
  status TEXT NOT NULL, -- 'Pátio', 'Em-Descarga', 'Finalizado', 'Aguardando'
  entry_time TIMESTAMPTZ,
  exit_time TIMESTAMPTZ,
  dock_id TEXT, -- FK para docks.id
  cargo_weight NUMERIC,
  driver_name TEXT,
  agendamento TIMESTAMPTZ NOT NULL, -- Scheduled entry time
  scheduled_exit_time TIMESTAMPTZ, -- Scheduled exit time
  lacre TEXT,
  temperatura TEXT,
  history JSONB DEFAULT '[]'::jsonb, -- Armazena o histórico como JSONB
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela para Docas
CREATE TABLE IF NOT EXISTS docks (
  id TEXT PRIMARY KEY, -- Ex: 'dock-01', 'dock-02'
  name TEXT NOT NULL,
  status TEXT NOT NULL, -- 'available', 'occupied', 'maintenance', 'scheduled'
  scheduled_vehicle_id UUID, -- FK para vehicles.id -- CORRIGIDO: Alterado de TEXT para UUID
  scheduled_time TIMESTAMPTZ,
  estimated_completion TIMESTAMPTZ,
  type TEXT NOT NULL, -- 'Geral', 'Refrigerada', 'Carga Pesada'
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  FOREIGN KEY (scheduled_vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
);

-- Tabela para Ocorrências
CREATE TABLE IF NOT EXISTS occurrences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL,
  type TEXT NOT NULL, -- 'Atraso', 'Divergência de Carga', 'Dano na Mercadoria', 'Problema Documental', 'Falha Equipamento'
  description TEXT,
  date TIMESTAMPTZ NOT NULL,
  weight_impact NUMERIC,
  dock_id TEXT, -- FK para docks.id
  peso_total_geral NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (dock_id) REFERENCES docks(id) ON DELETE SET NULL
);

-- Tabela para Itens de Ocorrência (separei para melhor normalização)
CREATE TABLE IF NOT EXISTS occurrence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  occurrence_id UUID NOT NULL,
  codigo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  sif TEXT,
  validade_etiqueta TIMESTAMPTZ,
  quantidade INTEGER NOT NULL,
  peso_por_item NUMERIC NOT NULL,
  tipo_peso TEXT NOT NULL, -- 'fixo' | 'variavel'
  peso_total_item NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  FOREIGN KEY (occurrence_id) REFERENCES occurrences(id) ON DELETE CASCADE
);

-- Tabela para Documentos (anexos)
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID NOT NULL, -- ID do veículo ou ocorrência ao qual o documento está anexado
  record_type TEXT NOT NULL, -- 'vehicle' | 'occurrence'
  filename TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size NUMERIC NOT NULL,
  upload_date TIMESTAMPTZ DEFAULT now(),
  url TEXT NOT NULL, -- URL do documento (pode ser do Supabase Storage ou placeholder)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índices para otimização de consultas
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles (status);
CREATE INDEX IF NOT EXISTS idx_vehicles_dock_id ON vehicles (dock_id);
CREATE INDEX IF NOT EXISTS idx_occurrences_vehicle_id ON occurrences (vehicle_id);
CREATE INDEX IF NOT EXISTS idx_occurrence_items_occurrence_id ON occurrence_items (occurrence_id);
CREATE INDEX IF NOT EXISTS idx_documents_record_id_type ON documents (record_id, record_type);

-- Funções para atualizar `updated_at` automaticamente
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para `updated_at`
CREATE TRIGGER set_vehicles_timestamp
BEFORE UPDATE ON vehicles
FOR EACH ROW
EXECUTE PROCEDURE update_timestamp();

CREATE TRIGGER set_docks_timestamp
BEFORE UPDATE ON docks
FOR EACH ROW
EXECUTE PROCEDURE update_timestamp();

CREATE TRIGGER set_occurrences_timestamp
BEFORE UPDATE ON occurrences
FOR EACH ROW
EXECUTE PROCEDURE update_timestamp();

CREATE TRIGGER set_occurrence_items_timestamp
BEFORE UPDATE ON occurrence_items
FOR EACH ROW
EXECUTE PROCEDURE update_timestamp();

CREATE TRIGGER set_documents_timestamp
BEFORE UPDATE ON documents
FOR EACH ROW
EXECUTE PROCEDURE update_timestamp();
