'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface Complaint {
  id: number;
  complaint_number: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  location?: string;
  created_at: string;
  updated_at: string;
}

interface HistoryItem {
  id: number;
  status_from: string | null;
  status_to: string;
  changed_by: number;
  note: string | null;
  created_at: string;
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

export default function ComplaintDetailPage() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params?.id as string;

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        // Get current user
        const userResponse = await fetch('/api/auth/me');
        if (!userResponse.ok) {
          router.push('/login');
          return;
        }
        const userData = await userResponse.json();
        setUser(userData);

        // Get complaint details
        const complaintResponse = await fetch(`/api/complaints/${complaintId}`);
        if (!complaintResponse.ok) {
          throw new Error('Failed to fetch complaint');
        }
        const data = await complaintResponse.json();
        setComplaint(data.complaint);
        setHistory(data.history || []);
        setNewStatus(data.complaint.status);
      } catch (err: any) {
        setError(err.message || 'Failed to load complaint');
      } finally {
        setLoading(false);
      }
    };

    if (complaintId) {
      fetchData();
    }
  }, [complaintId, router]);

  const handleStatusUpdate = async () => {
    if (!complaint || newStatus === complaint.status) {
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/complaints/${complaint.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          note: note || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      const updated = await response.json();
      setComplaint(updated);
      setSuccess('Complaint updated successfully');
      setNote('');

      // Refresh history
      const historyResponse = await fetch(`/api/complaints/${complaint.id}`);
      if (historyResponse.ok) {
        const data = await historyResponse.json();
        setHistory(data.history || []);
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update complaint');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
        <div className="max-w-4xl mx-auto">
          <Link href="/dashboard/customer">
            <Button variant="outline" className="mb-4 border-slate-600 text-slate-200">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <Card className="border-red-500/20 bg-red-500/10">
            <CardContent className="pt-6 text-red-400">Complaint not found</CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const canEdit = user && (user.role === 'admin' || user.role === 'employee');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="max-w-4xl mx-auto">
        <Link href={user?.role === 'customer' ? '/dashboard/customer' : `/dashboard/${user?.role}`}>
          <Button variant="outline" className="mb-4 border-slate-600 text-slate-200">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-4 mb-4 text-red-400">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-lg bg-green-500/10 p-4 mb-4 text-green-400">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <Card className="border-slate-700 bg-slate-800 mb-6">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-white text-2xl">{complaint.title}</CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  {complaint.complaint_number} • {new Date(complaint.created_at).toLocaleString()}
                </CardDescription>
              </div>
              <Badge className={statusColors[complaint.status as keyof typeof statusColors]}>
                {complaint.status.replace('_', ' ')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Category</p>
                <p className="text-sm text-white mt-1">{complaint.category}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Priority</p>
                <div className="mt-1">
                  <Badge className={priorityColors[complaint.priority as keyof typeof priorityColors]}>
                    {complaint.priority}
                  </Badge>
                </div>
              </div>
              {complaint.location && (
                <div>
                  <p className="text-xs font-medium text-slate-400">Location</p>
                  <p className="text-sm text-white mt-1">{complaint.location}</p>
                </div>
              )}
            </div>

            <div>
              <p className="text-sm font-medium text-slate-300 mb-2">Description</p>
              <p className="text-sm text-slate-400 whitespace-pre-wrap">{complaint.description}</p>
            </div>
          </CardContent>
        </Card>

        {canEdit && (
          <Card className="border-slate-700 bg-slate-800 mb-6">
            <CardHeader>
              <CardTitle className="text-white">Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">New Status</label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="border-slate-600 bg-slate-700 text-white">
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
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">Note (optional)</label>
                <Textarea
                  placeholder="Add a note about this update"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                  rows={3}
                />
              </div>

              <Button
                onClick={handleStatusUpdate}
                disabled={updating || newStatus === complaint.status}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {updating ? 'Updating...' : 'Update Complaint'}
              </Button>
            </CardContent>
          </Card>
        )}

        {history.length > 0 && (
          <Card className="border-slate-700 bg-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Status History</CardTitle>
              <CardDescription className="text-slate-400">
                {history.length} update{history.length !== 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-4 border-b border-slate-700 last:border-0">
                    <div className="flex-shrink-0">
                      <div className="h-2 w-2 mt-2 rounded-full bg-blue-400"></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">
                        Status changed{item.status_from ? ` from ${item.status_from}` : ''} to{' '}
                        <Badge className={statusColors[item.status_to as keyof typeof statusColors]}>
                          {item.status_to}
                        </Badge>
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                      {item.note && <p className="text-sm text-slate-300 mt-2">{item.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
