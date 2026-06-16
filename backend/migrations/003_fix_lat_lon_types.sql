-- Fix latitude/longitude column types from DECIMAL to DOUBLE PRECISION
-- to match Rust f64 type

ALTER TABLE deliveries 
    ALTER COLUMN delivery_latitude TYPE DOUBLE PRECISION USING delivery_latitude::DOUBLE PRECISION,
    ALTER COLUMN delivery_longitude TYPE DOUBLE PRECISION USING delivery_longitude::DOUBLE PRECISION;