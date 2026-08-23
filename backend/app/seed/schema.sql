-- ============================================================
-- QueueLess Database Schema & Row Level Security (RLS) Policies
-- PostgreSQL / Supabase Migration
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable RLS on all tables
ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS business_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS services ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS queue_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS queue_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS reservation_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS virtual_queue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS business_best_times ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS queue_events ENABLE ROW LEVEL SECURITY;

-- Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER', -- 'CUSTOMER', 'BUSINESS_ADMIN'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Businesses Table
CREATE TABLE IF NOT EXISTS businesses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'Café', 'Restaurant', 'Hospital', 'Bank', 'Government Office', 'University', 'Diagnostic Centre', 'Salon', 'Service Centre'
    description TEXT,
    owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Business Members Table
CREATE TABLE IF NOT EXISTS business_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'STAFF', -- 'OWNER', 'ADMIN', 'STAFF'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(business_id, user_id)
);

-- Services Table
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    average_service_time FLOAT NOT NULL DEFAULT 3.0, -- in minutes
    capacity INT NOT NULL DEFAULT 50,
    queue_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    reservation_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    virtual_queue_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    walk_in_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Resources Table
CREATE TABLE IF NOT EXISTS resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'Counter', 'Doctor', 'Cashier', 'Stylist', 'Service Desk', 'Table Group'
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE', -- 'ACTIVE', 'CLOSED', 'BREAK', 'MAINTENANCE'
    average_service_time FLOAT DEFAULT 3.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Queue Status Table
CREATE TABLE IF NOT EXISTS queue_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL UNIQUE REFERENCES services(id) ON DELETE CASCADE,
    current_token VARCHAR(50) NOT NULL DEFAULT '#0',
    people_waiting INT NOT NULL DEFAULT 0,
    people_served INT NOT NULL DEFAULT 0,
    average_service_time FLOAT NOT NULL DEFAULT 3.0,
    active_resources INT NOT NULL DEFAULT 1,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Queue History Table
CREATE TABLE IF NOT EXISTS queue_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    people_waiting INT NOT NULL,
    people_entered INT NOT NULL DEFAULT 0,
    people_served INT NOT NULL DEFAULT 0,
    average_service_time FLOAT NOT NULL,
    active_resources INT NOT NULL,
    abandonments INT NOT NULL DEFAULT 0,
    actual_wait_time FLOAT NOT NULL DEFAULT 0.0
);

-- Reservation Slots Table
CREATE TABLE IF NOT EXISTS reservation_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity INT NOT NULL DEFAULT 10,
    reserved_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(service_id, date, start_time)
);

-- Reservations Table
CREATE TABLE IF NOT EXISTS reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    slot_id UUID NOT NULL REFERENCES reservation_slots(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reference_code VARCHAR(50) NOT NULL UNIQUE,
    party_size INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'CONFIRMED', -- 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'NO_SHOW'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Virtual Queue Entries Table
CREATE TABLE IF NOT EXISTS virtual_queue_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    token_number VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'WAITING', -- 'WAITING', 'CALLED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'EXPIRED'
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    estimated_wait_min INT NOT NULL DEFAULT 0,
    estimated_wait_max INT NOT NULL DEFAULT 0,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Business Best Times Table
CREATE TABLE IF NOT EXISTS business_best_times (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id) ON DELETE CASCADE,
    day_of_week VARCHAR(20) NOT NULL, -- 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'All'
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Queue Events Table (Audit / Event Log for Learning & Analytics)
CREATE TABLE IF NOT EXISTS queue_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL, -- 'QUEUE_JOINED', 'PERSON_SERVED', 'PERSON_ABANDONED', etc.
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Profiles Policy
CREATE POLICY "Users can view their own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Services (Public read access)
CREATE POLICY "Anyone can view active services" ON services
    FOR SELECT USING (true);

-- Reservations Policy
CREATE POLICY "Customers can view their own reservations" ON reservations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Customers can insert their own reservations" ON reservations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Customers can update/cancel their own reservations" ON reservations
    FOR UPDATE USING (auth.uid() = user_id);

-- Virtual Queue Policy
CREATE POLICY "Customers can view their virtual queue entries" ON virtual_queue_entries
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Customers can join virtual queue" ON virtual_queue_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Customers can leave their virtual queue" ON virtual_queue_entries
    FOR UPDATE USING (auth.uid() = user_id);

-- Business Admin Isolation Policies
CREATE POLICY "Business owner full access to business" ON businesses
    FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Business admins can manage services" ON services
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM businesses b 
            WHERE b.id = services.business_id AND b.owner_id = auth.uid()
        )
    );

CREATE POLICY "Business admins can manage resources" ON resources
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM businesses b 
            WHERE b.id = resources.business_id AND b.owner_id = auth.uid()
        )
    );

CREATE POLICY "Business admins can manage queue status" ON queue_status
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM services s
            JOIN businesses b ON b.id = s.business_id
            WHERE s.id = queue_status.service_id AND b.owner_id = auth.uid()
        )
    );

CREATE POLICY "Business admins can manage reservations" ON reservations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM services s
            JOIN businesses b ON b.id = s.business_id
            WHERE s.id = reservations.service_id AND b.owner_id = auth.uid()
        )
    );
