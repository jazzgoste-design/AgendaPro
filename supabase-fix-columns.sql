-- Script para corrigir schema faltante no Supabase
-- Execute isto no SQL Editor do seu Supabase Dashboard

-- Adicionar coluna last_six_month_reset_date se não existir
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_six_month_reset_date TIMESTAMP;

-- Adicionar coluna service_ids em appointments se não existir  
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS service_ids TEXT;
