'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface Complaint {
  id: number;
  complaint_number: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface AdminComplaintsTableProps {
  refreshTrigger?: number;
}

const statusColors = {
  open: 'bg-yellow-500/10 text-yellow-400',
  in_progress: 'bg-blue-500/10 text-blue-400',
  resolved: 'bg-green-500/10 text-green-400',
  closed: 'bg-slate-500/10 text-slate-400',
  rejected: 'bg-red-500/10 text-red-400',
};

const priorityColors = {
  low: 'bg-slate-500/10 text-slate-400',
  medium: 'bg-blue-500/10 text-blue-400',
  high: 'bg-orange-500/10 text-orange-400',
  critical: 'bg-red-500/10 text-red-400',
};

export function AdminComplaintsTable({ refreshTrigger }: AdminComplaintsTableProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchComplaints();
  }, [refreshTrigger]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/complaints');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch complaints');
      }

      setComplaints(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (complaintId: number, newStatus: string) => {
    setUpdatingId(complaintId);
    try {
      const response = await fetch(`/api/complaints/${complaintId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setComplaints((prev) =>
          prev.map((c) => (c.id === complaintId ? { ...c, status: newStatus } : c))
        );
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-500/20 bg-red-500/10">
        <CardContent className="pt-6 text-red-400">{error}</CardContent>
      </Card>
    );
  }

  if (complaints.length === 0) {
    return (
      <Card className="border-slate-700 bg-slate-800">
        <CardContent className="pt-6 text-center text-slate-400">
          No complaints found
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-700 bg-slate-800">
      <CardHeader>
        <CardTitle className="text-white">All Complaints</CardTitle>
        <CardDescription className="text-slate-400">
          {complaints.length} total complaint{complaints.length !== 1 ? 's' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 font-medium text-slate-300">Complaint</th>
                <th className="text-left py-3 px-4 font-medium text-slate-300">Category</th>
                <th className="text-left py-3 px-4 font-medium text-slate-300">Priority</th>
                <th className="text-left py-3 px-4 font-medium text-slate-300">Status</th>
                <th className="text-left py-3 px-4 font-medium text-slate-300">Date</th>
                <th className="text-left py-3 px-4 font-medium text-slate-300">Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.id} className="border-b border-slate-700/50 hover:bg-slate-700/50">
                  <td className="py-3 px-4">
                    <Link
                      href={`/complaints/${complaint.id}`}
                      className="text-blue-400 hover:text-blue-300 truncate block max-w-xs"
                      title={complaint.title}
                    >
                      {complaint.title}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{complaint.category}</td>
                  <td className="py-3 px-4">
                    <Badge className={priorityColors[complaint.priority as keyof typeof priorityColors]}>
                      {complaint.priority}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Select value={complaint.status} onValueChange={(value) => handleStatusChange(complaint.id, value)}>
                      <SelectTrigger className="w-32 border-slate-600 bg-slate-700 text-white text-xs h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-slate-600 bg-slate-700">
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-xs">
                    {new Date(complaint.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-slate-600 text-slate-300 hover:bg-slate-700"
                      asChild
                    >
                      <Link href={`/complaints/${complaint.id}`}>View</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
