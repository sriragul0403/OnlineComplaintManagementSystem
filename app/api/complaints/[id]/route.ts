import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import { sql } from '@/lib/db';
import { z } from 'zod';

const updateComplaintSchema = z.object({
  status: z.enum(['open', 'in_progress', 'resolved', 'closed', 'rejected']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  assigned_to: z.number().optional(),
  note: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const complaintId = parseInt(id);

    const result = await sql`
      SELECT * FROM complaints WHERE id = ${complaintId};
    `;

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Complaint not found' },
        { status: 404 }
      );
    }

    const complaint = result[0];

    // Check authorization
    if (user.role === 'customer' && complaint.customer_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Get complaint history
    const historyResult = await sql`
      SELECT * FROM complaint_history
      WHERE complaint_id = ${complaintId}
      ORDER BY created_at DESC;
    `;

    return NextResponse.json({
      complaint,
      history: historyResult || [],
    });
  } catch (error: any) {
    console.error('[v0] Get complaint error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch complaint' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user || (user.role !== 'admin' && user.role !== 'employee')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const complaintId = parseInt(id);
    const body = await request.json();
    const data = updateComplaintSchema.parse(body);

    // Get current complaint
    const currentResult = await sql`
      SELECT * FROM complaints WHERE id = ${complaintId};
    `;

    if (!currentResult || currentResult.length === 0) {
      return NextResponse.json(
        { error: 'Complaint not found' },
        { status: 404 }
      );
    }

    const currentComplaint = currentResult[0];

    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];

    if (data.status) {
      updates.push('status = $' + (values.length + 1));
      values.push(data.status);
    }
    if (data.priority) {
      updates.push('priority = $' + (values.length + 1));
      values.push(data.priority);
    }
    if (data.assigned_to !== undefined) {
      updates.push('assigned_to = $' + (values.length + 1));
      values.push(data.assigned_to);
    }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    if (updates.length === 1) {
      // Only updated_at, no actual changes
      return NextResponse.json(currentComplaint);
    }

    // Update complaint
    const updateResult = await sql`
      UPDATE complaints
      SET ${updates.join(', ')}
      WHERE id = ${complaintId}
      RETURNING *;
    `;

    // Record status change if status was updated
    if (data.status && data.status !== currentComplaint.status) {
      await sql`
        INSERT INTO complaint_history (complaint_id, status_from, status_to, changed_by, note)
        VALUES (${complaintId}, ${currentComplaint.status}, ${data.status}, ${user.id}, ${data.note || null});
      `;
    }

    return NextResponse.json(updateResult[0]);
  } catch (error: any) {
    console.error('[v0] Update complaint error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update complaint' },
      { status: 500 }
    );
  }
}
