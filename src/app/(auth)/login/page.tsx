'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader } from '@/components/ui/loader';
import { AuthVisualPanel } from '@/components/auth/AuthVisualPanel';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authApi.login({ email, password });
      const { user, token } = res.data.data;
      login(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push('/account');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Invalid email or password';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      <div className="mx-auto max-w-5xl border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <AuthVisualPanel
          headline="Welcome Back to the Archive."
          description="Sign in to track your orders, manage saved delivery addresses, and reorder your favourite fits."
        />

        {/* Right: Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 space-y-6 bg-white flex flex-col justify-center">
          <div className="border-b border-black/15 pb-4">
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-400 block mb-1">
              Access Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black leading-none">
              Sign In
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email">
                Email Address <span className="text-red-600">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">
                Password <span className="text-red-600">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
              {loading ? <Loader variant="inline" /> : 'Sign In'}
            </Button>
          </form>

          <div className="border-t border-black/15 pt-4 text-center text-xs font-bold uppercase space-y-2">
            <p className="text-neutral-500">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-black underline font-black">
                Register here
              </Link>
            </p>
            <p className="text-neutral-400 text-[10px]">
              Ordered as a guest?{' '}
              <Link href="/track-order" className="text-black underline font-black">
                Track Order with Phone
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
