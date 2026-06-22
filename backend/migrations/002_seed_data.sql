-- Clear existing data
DELETE FROM notifications;
DELETE FROM expenses;
DELETE FROM deliveries;

-- Insert sample deliveries for Yaoundé locations with TODAY's dates
INSERT INTO deliveries (id, merchant_id, rider_id, customer_name, customer_phone, delivery_address, delivery_latitude, delivery_longitude, product_description, product_value, delivery_fee, otp_code, status, assigned_at, started_at, completed_at, expected_delivery_time) VALUES
('d4e5f6a7-b8c9-0123-defa-234567890123', 'e5f6a7b8-c9d0-1234-efab-345678901234', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Monique Biya', '+237699111111', 'Bastos, Rue du Plateau, Yaoundé', 3.8765, 11.5212, 'Colis commerce - vêtements', 50000, 1500, '1234', 'assigned', NOW(), NULL, NULL, NOW() + INTERVAL '2 hours'),
('b8c9d0e1-f2a3-4567-bcde-678901234567', 'c9d0e1f2-a3b4-5678-cdef-789012345678', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Chantal Fotso', '+237699555555', 'Ndamloa, Avenue Kennedy, Yaoundé', 3.8567, 11.5178, 'Produits cosmétiques', 45000, 1200, '7890', 'delivered', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '3 hours'),
('e5f6a7b8-c9d0-1234-efab-345678901234', 'f6a7b8c9-d0e1-2345-fabc-456789012345', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Paul Essomba', '+237699222222', 'Mfoundi, Marché Central, Yaoundé', 3.8675, 11.5128, 'Documents administratifs', 25000, 1000, '5678', 'in_transit', NOW() - INTERVAL '1 hour', NOW(), NULL, NOW() + INTERVAL '1 hour'),
('c3d4e5f6-a7b8-9012-cdef-123456789012', 'a7b8c9d0-e1f2-3456-abcd-567890123456', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Martine Ngono', '+237699333333', 'Odza, Quartier Nkolmesseng, Yaoundé', 3.8156, 11.5234, 'Électroménager - ventilateur', 35000, 2000, '9012', 'in_transit', NOW(), NOW(), NULL, NOW() + INTERVAL '3 hours'),
('a7b8c9d0-e1f2-3456-abcd-567890123456', 'b8c9d0e1-f2a3-4567-bcde-678901234567', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'Robert Mbida', '+237699444444', 'Mvan, Carrefour Okola, Yaoundé', 3.8923, 11.5087, 'Matériaux de construction - ciment 2 sacs', 30000, 3500, '3456', 'assigned', NOW(), NULL, NULL, NOW() + INTERVAL '4 hours'),
('f6a7b8c9-d0e1-2345-fabc-456789012345', 'a7b8c9d0-e1f2-3456-abcd-567890123456', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Test User', '+237699666666', 'Test Address, Yaoundé', 3.87, 11.52, 'Test delivery', 10000, 500, '9999', 'delivered', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 30 minutes', NOW() - INTERVAL '1 hour', NOW());

-- Insert sample expenses
INSERT INTO expenses (id, rider_id, category, amount, description, status, created_at) VALUES
('c9d0e1f2-a3b4-5678-cdef-789012345678', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'FUEL', 3500, 'Essence pour la journée', 'APPROVED', NOW() - INTERVAL '1 day'),
('d0e1f2a3-b4c5-6789-defa-890123456789', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'MAINTENANCE', 10000, 'Réparation pneu arrière', 'PENDING', NOW() - INTERVAL '3 hours'),
('e1f2a3b4-c5d6-7890-efab-901234567890', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'FUEL', 4000, 'Essence matinale', 'PENDING', NOW() - INTERVAL '2 hours');

-- Insert sample notifications
INSERT INTO notifications (id, rider_id, title, message, notification_type, related_id, is_read, created_at) VALUES
('f2a3b4c5-d6e7-8901-fabc-012345678901', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'New delivery assigned', 'A new delivery has been assigned to you at Bastos', 'DELIVERY_ASSIGNED', 'd4e5f6a7-b8c9-0123-defa-234567890123', false, NOW() - INTERVAL '30 minutes'),
('a3b4c5d6-e7f8-9012-abcd-123456789012', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Expense approved', 'Your expense of 3,500 FCFA for fuel has been approved', 'EXPENSE_APPROVED', 'c9d0e1f2-a3b4-5678-cdef-789012345678', true, NOW() - INTERVAL '2 hours'),
('b4c5d6e7-f8a9-0123-bcde-234567890123', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Reminder', 'You have 3 pending deliveries today', 'SYSTEM', NULL, false, NOW() - INTERVAL '1 hour');