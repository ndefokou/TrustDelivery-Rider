-- Rename riders table to carriers
ALTER TABLE riders RENAME TO carriers;

-- Rename columns
ALTER TABLE carriers RENAME COLUMN full_name TO company_name;
ALTER TABLE carriers RENAME COLUMN phone TO phone;

-- Drop rider-specific columns
ALTER TABLE carriers DROP COLUMN IF EXISTS national_id;
ALTER TABLE carriers DROP COLUMN IF EXISTS motorbike_brand;
ALTER TABLE carriers DROP COLUMN IF EXISTS motorbike_model;
ALTER TABLE carriers DROP COLUMN IF EXISTS motorbike_plate;
ALTER TABLE carriers DROP COLUMN IF EXISTS emergency_contact_name;
ALTER TABLE carriers DROP COLUMN IF EXISTS emergency_contact_phone;
ALTER TABLE carriers DROP COLUMN IF EXISTS profile_photo_url;

-- Add carrier-specific columns
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS coverage_zones JSONB DEFAULT '[]'::jsonb;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS max_capacity INTEGER DEFAULT 200;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS base_fee DOUBLE PRECISION DEFAULT 1500;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS price_per_km DOUBLE PRECISION DEFAULT 200;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS performance_score DOUBLE PRECISION DEFAULT 0;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS total_deliveries INTEGER DEFAULT 0;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS completed_deliveries INTEGER DEFAULT 0;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS failed_deliveries INTEGER DEFAULT 0;
ALTER TABLE carriers ADD COLUMN IF NOT EXISTS total_revenue DOUBLE PRECISION DEFAULT 0;

-- Add carrier-specific columns to deliveries
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS assigned_carrier_id UUID REFERENCES carriers(id);
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(255);
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS recipient_name VARCHAR(255);
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS delivery_photo_url TEXT;
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS signature_url TEXT;
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS proof_notes TEXT;
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS pickup_address TEXT;
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS pickup_latitude DOUBLE PRECISION;
ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS pickup_longitude DOUBLE PRECISION;

-- Copy old rider_id to assigned_carrier_id
UPDATE deliveries SET assigned_carrier_id = COALESCE(assigned_rider_id, rider_id) WHERE assigned_carrier_id IS NULL;

-- Rename assigned_rider_id to legacy (keep for transition)
-- Don't drop yet to maintain backward compatibility during migration
-- ALTER TABLE deliveries DROP COLUMN IF EXISTS assigned_rider_id;
-- ALTER TABLE deliveries DROP COLUMN IF EXISTS rider_id;

-- Rename notifications.rider_id to carrier_id
ALTER TABLE notifications RENAME COLUMN rider_id TO carrier_id;

-- Drop expenses table (carriers don't track individual expenses)
DROP TABLE IF EXISTS expenses CASCADE;

-- Drop rider_expenses if exists
DROP TABLE IF EXISTS rider_expenses CASCADE;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_carriers_email ON carriers(email);
CREATE INDEX IF NOT EXISTS idx_carriers_phone ON carriers(phone);
CREATE INDEX IF NOT EXISTS idx_deliveries_assigned_carrier_id ON deliveries(assigned_carrier_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_notifications_carrier_id ON notifications(carrier_id);

-- Drop old indexes if they exist with old names
DROP INDEX IF EXISTS idx_riders_phone;
DROP INDEX IF EXISTS idx_deliveries_rider_id;
DROP INDEX IF EXISTS idx_deliveries_assigned_rider_id;
DROP INDEX IF EXISTS idx_expenses_rider_id;
DROP INDEX IF EXISTS idx_notifications_rider_id;

-- Update trigger
DROP TRIGGER IF EXISTS update_riders_updated_at ON carriers;
CREATE TRIGGER update_carriers_updated_at BEFORE UPDATE ON carriers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();