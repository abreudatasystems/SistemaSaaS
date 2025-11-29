-- Add settings column to tenants table
-- This column stores tenant-specific settings like currency, theme, etc.

ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{"currency": "BRL", "currencySymbol": "R$", "theme": "light"}'::jsonb;

-- Update existing tenants to have default settings if null
UPDATE tenants 
SET settings = '{"currency": "BRL", "currencySymbol": "R$", "theme": "light"}'::jsonb
WHERE settings IS NULL;

-- Verify the column was added
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'tenants' AND column_name = 'settings';
