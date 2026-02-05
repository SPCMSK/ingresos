-- Add status column to service_orders table
ALTER TABLE service_orders 
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending' 
CHECK (status IN ('pending', 'in_progress', 'repaired', 'delivered'));

-- Create index on status for faster filtering
CREATE INDEX IF NOT EXISTS idx_service_orders_status ON service_orders(status);

-- Create index on dates for faster range filtering
CREATE INDEX IF NOT EXISTS idx_service_orders_ingress_date ON service_orders(date_ingress);
