import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import { sql } from '@/lib/db';
import { z } from 'zod';

const createComplaintSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  location: z.string().optional(),
});

// Generate complaint number
function generateComplaintNumber(): string {
  const date = new Date();
  const timestamp = date.getTime();
  return `COMP-${date.getFullYear()}-${timestamp.toString().slice(-8)}`;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user || user.role !== 'customer') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = createComplaintSchema.parse(body);

    const complaintNumber = generateComplaintNumber();

    const result = await sql`
      INSERT INTO complaints (complaint_number, customer_id, title, description, category, priority, location)
      VALUES (${complaintNumber}, ${user.id}, ${data.title}, ${data.description}, ${data.category}, ${data.priority}, ${data.location || null})
      RETURNING *;
    `;

    if (!result || result.length === 0) {
      throw new Error('Failed to create complaint');
    }

    return NextResponse.json(result[0], { status: 201 });
  } catch (error: any) {
    console.error('[v0] Create complaint error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create complaint' },
      { status: 500 }
    );
  }
}

// Get all complaints (admin/employee) or user's complaints (customer)
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let result;

    if (user.role === 'customer') {
      // Customers see only their own complaints
      result = await sql`
        SELECT * FROM complaints
        WHERE customer_id = ${user.id}
        ORDER BY created_at DESC;
      `;
    } else if (user.role === 'employee' || user.role === 'admin') {
      // Employees see assigned complaints, admins see all
      if (user.role === 'employee') {
        result = await sql`
          SELECT * FROM complaints
          WHERE assigned_to = ${user.id} OR status = 'open'
          ORDER BY priority DESC, created_at DESC;
        `;
      } else {
        result = await sql`
          SELECT * FROM complaints
          ORDER BY priority DESC, created_at DESC;
        `;
      }
    }

    return NextResponse.json(result || [], { status: 200 });
  } catch (error: any) {
    console.error('[v0] Get complaints error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch complaints' },
      { status: 500 }
    );
  }
}
