import { NextRequest, NextResponse } from 'next/server';
import { registerUser, setAuthCookie } from '@/lib/auth';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  role: z.enum(['customer', 'admin', 'employee']),
  phone: z.string().optional(),
  department: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const data = registerSchema.parse(body);

    // Register user
    const user = await registerUser(
      data.email,
      data.password,
      data.fullName,
      data.role,
      data.phone,
      data.department
    );

    // Create token and set cookie
    const token = require('@/lib/auth').createToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await setAuthCookie(token);

    return NextResponse.json(
      { user, token },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[v0] Registration error:', error);

    if (error.message.includes('duplicate key')) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    if (error.message.includes('does not exist')) {
      return NextResponse.json(
        { error: 'Database not initialized. Please visit /api/init to set up the database.' },
        { status: 503 }
      );
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}
