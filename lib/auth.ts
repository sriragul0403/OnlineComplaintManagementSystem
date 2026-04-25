import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { sql } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';
const JWT_EXPIRATION = '7d';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'customer' | 'admin' | 'employee';
  phone?: string;
  department?: string;
}

export interface TokenPayload {
  id: number;
  email: string;
  role: string;
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcryptjs.genSalt(10);
  return bcryptjs.hash(password, salt);
}

// Verify password
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(password, hash);
}

// Create JWT token
export function createToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRATION });
}

// Verify JWT token
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

// Register user
export async function registerUser(
  email: string,
  password: string,
  fullName: string,
  role: 'customer' | 'admin' | 'employee',
  phone?: string,
  department?: string
): Promise<User> {
  const passwordHash = await hashPassword(password);

  const result = await sql`
    INSERT INTO users (email, password_hash, full_name, role, phone, department)
    VALUES (${email}, ${passwordHash}, ${fullName}, ${role}, ${phone || null}, ${department || null})
    RETURNING id, email, full_name, role, phone, department;
  `;

  if (!result || result.length === 0) {
    throw new Error('Failed to register user');
  }

  return {
    id: result[0].id,
    email: result[0].email,
    full_name: result[0].full_name,
    role: result[0].role,
    phone: result[0].phone,
    department: result[0].department,
  };
}

// Login user
export async function loginUser(email: string, password: string): Promise<{ user: User; token: string }> {
  const result = await sql`
    SELECT id, email, password_hash, full_name, role, phone, department
    FROM users
    WHERE email = ${email}
  `;

  if (!result || result.length === 0) {
    throw new Error('Invalid email or password');
  }

  const user = result[0];
  const isValidPassword = await verifyPassword(password, user.password_hash);

  if (!isValidPassword) {
    throw new Error('Invalid email or password');
  }

  const token = createToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      department: user.department,
    },
    token,
  };
}

// Get user from token
export async function getUserFromToken(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return null;
    }

    const payload = verifyToken(token);
    if (!payload) {
      return null;
    }

    const result = await sql`
      SELECT id, email, full_name, role, phone, department
      FROM users
      WHERE id = ${payload.id}
    `;

    if (!result || result.length === 0) {
      return null;
    }

    return {
      id: result[0].id,
      email: result[0].email,
      full_name: result[0].full_name,
      role: result[0].role,
      phone: result[0].phone,
      department: result[0].department,
    };
  } catch {
    return null;
  }
}

// Set auth cookie
export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

// Clear auth cookie
export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
}
