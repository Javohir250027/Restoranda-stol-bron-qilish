CREATE TABLE IF NOT EXISTS tables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    seats INTEGER NOT NULL,
    zone TEXT NOT NULL,
    is_booked INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_id INTEGER NOT NULL,
    guest_name TEXT NOT NULL,
    guest_phone TEXT NOT NULL,
    booking_time TEXT NOT NULL,
    guest_count INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (table_id) REFERENCES tables(id) ON DELETE CASCADE
);

INSERT INTO tables (name, seats, zone, is_booked) VALUES
    ('Stol №1', 2, 'Deraza oldi', 0),
    ('Stol №2', 4, 'Zal markazi', 0),
    ('Stol №3', 4, 'Zal markazi', 0),
    ('Stol №4', 6, 'Oilaviy burchak', 0),
    ('Stol №5', 2, 'Deraza oldi', 0),
    ('Stol №6', 8, 'VIP xona', 0);