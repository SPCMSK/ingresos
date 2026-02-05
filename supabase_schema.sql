-- Create service_orders table
CREATE TABLE IF NOT EXISTS service_orders (
    id BIGSERIAL PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    
    -- Client information
    client_name TEXT NOT NULL,
    client_rut TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    client_email TEXT NOT NULL,
    
    -- Equipment information
    equipment_brand TEXT NOT NULL,
    equipment_model TEXT NOT NULL,
    equipment_serial_number TEXT NOT NULL,
    
    -- Diagnosis
    diagnosis_description TEXT NOT NULL,
    
    -- Costs
    cost_inspection_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
    cost_estimated_budget NUMERIC(10, 2) NOT NULL DEFAULT 0,
    cost_deposit NUMERIC(10, 2) NOT NULL DEFAULT 0,
    
    -- Dates
    date_ingress DATE NOT NULL,
    date_estimated_delivery DATE NOT NULL,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create index on client_name for faster searches
CREATE INDEX IF NOT EXISTS idx_service_orders_client_name ON service_orders(client_name);

-- Create index on order_number
CREATE INDEX IF NOT EXISTS idx_service_orders_order_number ON service_orders(order_number);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_service_orders_updated_at
    BEFORE UPDATE ON service_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to generate next order number
CREATE OR REPLACE FUNCTION get_next_order_number()
RETURNS TEXT AS $$
DECLARE
    next_num INTEGER;
    next_order TEXT;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING(order_number FROM 4) AS INTEGER)), 0) + 1
    INTO next_num
    FROM service_orders;
    
    next_order := 'OS-' || LPAD(next_num::TEXT, 4, '0');
    RETURN next_order;
END;
$$ LANGUAGE plpgsql;
