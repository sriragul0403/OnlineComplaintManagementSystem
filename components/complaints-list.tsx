'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

interface Complaint {
  id: number;
  complaint_number: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface ComplaintsListProps {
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

export function ComplaintsList({ refreshTrigger }: ComplaintsListProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    <div className="space-y-4">
      {complaints.map((complaint) => (
        <Link key={complaint.id} href={`/complaints/${complaint.id}`}>
          <Card className="border-slate-700 bg-slate-800 cursor-pointer transition-all hover:border-slate-600 hover:bg-slate-750">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-white truncate">{complaint.title}</CardTitle>
                  <CardDescription className="text-slate-400 text-xs mt-1">
                    {complaint.complaint_number} • {new Date(complaint.created_at).toLocaleDateString()}
                  </CardDescription>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Badge className={statusColors[complaint.status as keyof typeof statusColors]}>
                    {complaint.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-slate-300 line-clamp-2">
                  {complaint.description}
                </p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-slate-600 text-slate-300">
                    {complaint.category}
                  </Badge>
                  <Badge className={priorityColors[complaint.priority as keyof typeof priorityColors]}>
                    {complaint.priority}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
