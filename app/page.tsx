import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Users, Zap, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-xl font-bold text-white">ComplaintHub</div>
          <div className="flex gap-3">
            <Link href="/login">
              <Button variant="outline" className="border-slate-600 text-slate-200">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Register</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold text-white text-balance">
            Manage Customer Complaints Efficiently
          </h1>
          <p className="text-lg md:text-xl text-slate-400 text-balance">
            A complete solution for filing, tracking, and resolving customer complaints with role-based access and real-time updates.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-slate-600 text-slate-200 w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20 bg-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500/10 text-blue-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Easy Complaint Filing</h3>
              <p className="text-slate-400">
                Customers can quickly submit complaints with detailed information and track their status in real-time.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-green-500/10 text-green-400">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Role-Based Access</h3>
              <p className="text-slate-400">
                Three user roles (Customer, Employee, Admin) with specific dashboards and permissions for controlled access.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-purple-500/10 text-purple-400">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Quick Resolution</h3>
              <p className="text-slate-400">
                Employees can manage assigned complaints and update statuses with notes for quick resolution tracking.
              </p>
            </div>
          </div>

          {/* Additional Features */}
          <div className="mt-12 grid md:grid-cols-2 gap-8">
            {/* Feature 4 */}
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-orange-500/10 text-orange-400">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Secure & Reliable</h3>
              <p className="text-slate-400">
                Built with security in mind using bcrypt password hashing, JWT authentication, and HTTP-only cookies.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-pink-500/10 text-pink-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Complete History</h3>
              <p className="text-slate-400">
                Full audit trail of all status changes and updates with timestamps and notes for transparency.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border border-slate-700 p-12">
          <h2 className="text-3xl font-bold text-white">Ready to Get Started?</h2>
          <p className="text-lg text-slate-400">
            Join thousands of organizations using ComplaintHub to streamline their complaint management process.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                Create Account
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-slate-600 text-slate-200 w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/50 px-4 py-8">
        <div className="max-w-6xl mx-auto text-center text-slate-400 text-sm">
          <p>© 2024 ComplaintHub. All rights reserved. Built with Next.js and React.</p>
        </div>
      </footer>

      {/* Demo Credentials Section */}
      <section className="px-4 py-16 bg-slate-800/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-8">Demo Credentials</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {/* Customer Demo */}
            <div className="bg-slate-700 rounded-lg p-6 space-y-2">
              <h3 className="font-semibold text-white">Customer</h3>
              <p className="text-sm text-slate-300">Email: <code className="bg-slate-600 px-2 py-1 rounded">customer@example.com</code></p>
              <p className="text-sm text-slate-300">Password: <code className="bg-slate-600 px-2 py-1 rounded">password</code></p>
            </div>

            {/* Employee Demo */}
            <div className="bg-slate-700 rounded-lg p-6 space-y-2">
              <h3 className="font-semibold text-white">Employee</h3>
              <p className="text-sm text-slate-300">Email: <code className="bg-slate-600 px-2 py-1 rounded">employee@example.com</code></p>
              <p className="text-sm text-slate-300">Password: <code className="bg-slate-600 px-2 py-1 rounded">password</code></p>
            </div>

            {/* Admin Demo */}
            <div className="bg-slate-700 rounded-lg p-6 space-y-2">
              <h3 className="font-semibold text-white">Admin</h3>
              <p className="text-sm text-slate-300">Email: <code className="bg-slate-600 px-2 py-1 rounded">admin@example.com</code></p>
              <p className="text-sm text-slate-300">Password: <code className="bg-slate-600 px-2 py-1 rounded">password</code></p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
