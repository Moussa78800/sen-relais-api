-- Utilisateur de test
INSERT INTO users (email, password_hash, first_name, last_name, phone, country) VALUES
('moussa.diop@example.com', '$2b$10$examplehash123456789', 'Moussa', 'Diop', '+221771234567', 'SN'),
('fatou.sow@example.com', '$2b$10$examplehash987654321', 'Fatou', 'Sow', '+221789876543', 'SN');

-- Réservation de test
INSERT INTO bookings (user_id, booking_reference, status, total_amount, currency, commission_amount, departure_date, return_date) VALUES
(
    (SELECT id FROM users WHERE email = 'moussa.diop@example.com'),
    'ABC123',
    'confirmed',
    450000.00,
    'XOF',
    22500.00,
    '2026-07-15',
    '2026-07-30'
);

-- Passagers pour cette réservation
INSERT INTO passengers (booking_id, first_name, last_name, date_of_birth, gender, passport_number, passport_expiry, nationality, passenger_type) VALUES
(
    (SELECT id FROM bookings WHERE booking_reference = 'ABC123'),
    'Moussa',
    'Diop',
    '1985-03-15',
    'male',
    'SN1234567',
    '2030-03-15',
    'SN',
    'adult'
),
(
    (SELECT id FROM bookings WHERE booking_reference = 'ABC123'),
    'Aissatou',
    'Diop',
    '1988-07-22',
    'female',
    'SN7654321',
    '2029-07-22',
    'SN',
    'adult'
);

-- Segment de vol (Dakar → Paris)
INSERT INTO flight_segments (booking_id, segment_order, flight_number, airline_code, airline_name, departure_airport, arrival_airport, departure_time, arrival_time, cabin_class) VALUES
(
    (SELECT id FROM bookings WHERE booking_reference = 'ABC123'),
    1,
    'AF715',
    'AF',
    'Air France',
    'DSS',
    'CDG',
    '2026-07-15 23:30:00',
    '2026-07-16 06:45:00',
    'economy'
);

-- Paiement
INSERT INTO payments (booking_id, amount, currency, payment_method, status, transaction_id) VALUES
(
    (SELECT id FROM bookings WHERE booking_reference = 'ABC123'),
    450000.00,
    'XOF',
    'wave',
    'completed',
    'WAVE_TXN_20260618_001'
);

-- Billets électroniques
INSERT INTO tickets (booking_id, passenger_id, ticket_number, pdf_url) VALUES
(
    (SELECT id FROM bookings WHERE booking_reference = 'ABC123'),
    (SELECT id FROM passengers WHERE passport_number = 'SN1234567'),
    '0572145789632',
    '/tickets/ABC123_SN1234567.pdf'
),
(
    (SELECT id FROM bookings WHERE booking_reference = 'ABC123'),
    (SELECT id FROM passengers WHERE passport_number = 'SN7654321'),
    '0572145789633',
    '/tickets/ABC123_SN7654321.pdf'
);