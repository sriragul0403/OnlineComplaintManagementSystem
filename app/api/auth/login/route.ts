import { NextRequest, NextResponse } from 'next/server';
import { loginUser, setAuthCookie, createToken } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const data = loginSchema.parse(body);

    // Login user
    const { user, token } = await loginUser(data.email, data.password);

    // Set auth cookie
    await setAuthCookie(token);

    return NextResponse.json(
      { user, token },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[v0] Login error:', error);

    if (error.message === 'Invalid email or password') {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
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
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
