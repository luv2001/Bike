-- Create the users_customuser table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'users_customuser') THEN
        CREATE TABLE users_customuser (
            id SERIAL PRIMARY KEY,
            password VARCHAR(128) NOT NULL,
            last_login TIMESTAMP WITH TIME ZONE NULL,
            is_superuser BOOLEAN NOT NULL,
            first_name VARCHAR(150) NOT NULL,
            last_name VARCHAR(150) NOT NULL,
            email VARCHAR(254) NOT NULL,
            is_staff BOOLEAN NOT NULL,
            is_active BOOLEAN NOT NULL,
            date_joined TIMESTAMP WITH TIME ZONE NOT NULL,
            phone_number VARCHAR(15) UNIQUE NOT NULL,
            is_customer BOOLEAN NOT NULL,
            is_admin BOOLEAN NOT NULL,
            last_location_lat DOUBLE PRECISION NULL,
            last_location_lon DOUBLE PRECISION NULL
        );
    END IF;
END $$;

-- Insert data into users_customuser if it doesn't already exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users_customuser WHERE id = 1) THEN
        INSERT INTO users_customuser (
            id, password, last_login, is_superuser, first_name, last_name, email, 
            is_staff, is_active, date_joined, phone_number, is_customer, is_admin, 
            last_location_lat, last_location_lon
        ) VALUES
        (1, 'pbkdf2_sha256$260000$examplehash', NULL, TRUE, 'Admin', 'User', 'admin@example.com', 
         TRUE, TRUE, NOW(), '1234567890', FALSE, TRUE, NULL, NULL);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM users_customuser WHERE id = 2) THEN
        INSERT INTO users_customuser (
            id, password, last_login, is_superuser, first_name, last_name, email, 
            is_staff, is_active, date_joined, phone_number, is_customer, is_admin, 
            last_location_lat, last_location_lon
        ) VALUES
        (2, 'pbkdf2_sha256$260000$examplehash', NULL, FALSE, 'John', 'Doe', 'john.doe@example.com', 
         FALSE, TRUE, NOW(), '9876543210', TRUE, FALSE, 37.7749, -122.4194);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM users_customuser WHERE id = 3) THEN
        INSERT INTO users_customuser (
            id, password, last_login, is_superuser, first_name, last_name, email, 
            is_staff, is_active, date_joined, phone_number, is_customer, is_admin, 
            last_location_lat, last_location_lon
        ) VALUES
        (3, 'pbkdf2_sha256$260000$examplehash', NULL, FALSE, 'Jane', 'Smith', 'jane.smith@example.com', 
         FALSE, TRUE, NOW(), '1122334455', TRUE, FALSE, 40.7128, -74.0060);
    END IF;
END $$;

-- Create the auth_group table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'auth_group') THEN
        CREATE TABLE auth_group (
            id SERIAL PRIMARY KEY,
            name VARCHAR(150) UNIQUE NOT NULL
        );
    END IF;
END $$;

-- Insert data into auth_group if it doesn't already exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM auth_group WHERE id = 1) THEN
        INSERT INTO auth_group (id, name) VALUES (1, 'Admins');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM auth_group WHERE id = 2) THEN
        INSERT INTO auth_group (id, name) VALUES (2, 'Customers');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM auth_group WHERE id = 3) THEN
        INSERT INTO auth_group (id, name) VALUES (3, 'Moderators');
    END IF;
END $$;

-- Create the auth_user_groups table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'auth_user_groups') THEN
        CREATE TABLE auth_user_groups (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users_customuser(id) ON DELETE CASCADE,
            group_id INTEGER NOT NULL REFERENCES auth_group(id) ON DELETE CASCADE
        );
    END IF;
END $$;

-- Insert data into auth_user_groups if it doesn't already exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM auth_user_groups WHERE id = 1) THEN
        INSERT INTO auth_user_groups (id, user_id, group_id) VALUES (1, 1, 1);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM auth_user_groups WHERE id = 2) THEN
        INSERT INTO auth_user_groups (id, user_id, group_id) VALUES (2, 2, 2);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM auth_user_groups WHERE id = 3) THEN
        INSERT INTO auth_user_groups (id, user_id, group_id) VALUES (3, 3, 2);
    END IF;
END $$;
