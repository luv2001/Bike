INSERT INTO users_customuser (
    id, password, last_login, is_superuser, first_name, last_name, email, 
    is_staff, is_active, date_joined, phone_number, is_customer, is_admin, 
    last_location_lat, last_location_lon
) VALUES
(1, 'pbkdf2_sha256$260000$examplehash', NULL, TRUE, 'Admin', 'User', 'admin@example.com', 
 TRUE, TRUE, NOW(), '1234567890', FALSE, TRUE, NULL, NULL),
(2, 'pbkdf2_sha256$260000$examplehash', NULL, FALSE, 'John', 'Doe', 'john.doe@example.com', 
 FALSE, TRUE, NOW(), '9876543210', TRUE, FALSE, 37.7749, -122.4194);
