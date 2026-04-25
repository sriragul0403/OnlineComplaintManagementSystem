'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ComplaintForm } from '@/components/complaint-form';
import { ComplaintsList } from '@/components/complaints-list';
import { LogOut } from 'lucide-react';

export default function CustomerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshComplaints, setRefreshComplaints] = useState(0);
  const [activeTab, setActiveTab] = useState('complaints');

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/login');
        } else {
          const userData = await response.json();
          if (userData.role !== 'customer') {
            router.push('/login');
          }
          setUser(userData);
        }
      } catch {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleComplaintSuccess = () => {
    setRefreshComplaints((prev) => prev + 1);
    setActiveTab('complaints');
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-900 p-4 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Customer Dashboard</h1>
            <p className="text-slate-400 mt-1">Welcome, {user?.full_name}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-slate-600 text-slate-200 hover:bg-slate-700"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="complaints" className="text-slate-200 data-[state=active]:text-white">
              My Complaints
            </TabsTrigger>
            <TabsTrigger value="new" className="text-slate-200 data-[state=active]:text-white">
              File New Complaint
            </TabsTrigger>
          </TabsList>

          <TabsContent value="complaints" className="space-y-4">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white mb-2">Your Complaints</h2>
              <p className="text-slate-400 text-sm">
                View and track all your submitted complaints
              </p>
            </div>
            <ComplaintsList refreshTrigger={refreshComplaints} />
          </TabsContent>

          <TabsContent value="new" className="max-w-2xl">
            <ComplaintForm onSuccess={handleComplaintSuccess} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
