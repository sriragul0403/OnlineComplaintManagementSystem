import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      return NextResponse.json(
        { error: 'DATABASE_URL is not configured' },
        { status: 500 }
      );
    }

    const sql = neon(databaseUrl);

    // Create users table
    await sql(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('customer', 'admin', 'employee')),
        phone VARCHAR(20),
        department VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create complaints table
    await sql(`
      CREATE TABLE IF NOT EXISTS complaints (
        id SERIAL PRIMARY KEY,
        complaint_number VARCHAR(50) UNIQUE NOT NULL,
        customer_id INTEGER NOT NULL REFERENCES users(id),
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        priority VARCHAR(50) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
        status VARCHAR(50) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed', 'rejected')),
        assigned_to INTEGER REFERENCES users(id),
        location VARCHAR(255),
        attachment_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create complaint_history table
    await sql(`
      CREATE TABLE IF NOT EXISTS complaint_history (
        id SERIAL PRIMARY KEY,
        complaint_id INTEGER NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
        status_from VARCHAR(50),
        status_to VARCHAR(50) NOT NULL,
        changed_by INTEGER NOT NULL REFERENCES users(id),
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes
    await sql(`CREATE INDEX IF NOT EXISTS idx_complaints_customer_id ON complaints(customer_id)`);
    await sql(`CREATE INDEX IF NOT EXISTS idx_complaints_assigned_to ON complaints(assigned_to)`);
    await sql(`CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status)`);
    await sql(`CREATE INDEX IF NOT EXISTS idx_complaint_history_complaint_id ON complaint_history(complaint_id)`);

    // Check if test data already exists
    const result = await sql('SELECT COUNT(*) as count FROM users');
    const userCount = result[0].count;

    if (userCount === 0) {
      // Insert test data with proper bcrypt hashes for "password"
      // These are bcrypt hashes for "password"
      await sql(`
        INSERT INTO users (email, password_hash, full_name, role, phone, department) VALUES
        ('admin@example.com', '$2b$10$YQ1FALs5B8Z9i6rQX5gfIu5NMWKz4YBnR8gzGDaJQ2q6C5lQNYHKe', 'Admin User', 'admin', '1234567890', 'Administration'),
        ('employee@example.com', '$2b$10$YQ1FALs5B8Z9i6rQX5gfIu5NMWKz4YBnR8gzGDaJQ2q6C5lQNYHKe', 'John Employee', 'employee', '1234567891', 'Support'),
        ('customer@example.com', '$2b$10$YQ1FALs5B8Z9i6rQX5gfIu5NMWKz4YBnR8gzGDaJQ2q6C5lQNYHKe', 'Jane Customer', 'customer', '1234567892', NULL)
      `);
    }

    return NextResponse.json({
      success: true,
      message: 'Database initialized successfully',
      userCount: userCount || 3,
    });
  } catch (error) {
    console.error('[v0] Database init error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Database initialization failed' },
      { status: 500 }
    );
  }
}
