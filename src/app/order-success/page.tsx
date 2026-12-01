'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ShoppingBag, ArrowRight, PackageSearch, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSettings } from '@/hooks/useSettings';
import { useAuthStore } from '@/store/auth';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';

interface GuestOrderSnapshot {
  orderId: string;
  name: string;
  email: string;
  phone: string;
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || 'Unknown';
  const { siteName } = useSettings();
  const { isAuthenticated, login } = useAuthStore();

  const [guestInfo, setGuestInfo] = useState<GuestOrderSnapshot | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);
  const [existingEmailNotice, setExistingEmailNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('jl_last_guest_order');
      if (!raw) return;
      const parsed: GuestOrderSnapshot = JSON.parse(raw);
      if (parsed && parsed.orderId === orderId) {
        setGuestInfo(parsed);
        if (parsed.email) setEmail(parsed.email);
      }
    } catch {}
  }, [orderId]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestInfo) return;

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error('Please enter your email address');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setCreatingAccount(true);
    setExistingEmailNotice(false);

    try {
      const res = await authApi.register({
        name: guestInfo.name || 'Customer',
        email: cleanEmail,
        phone: guestInfo.phone,
        password,
      });
      login(res.data.data.token, res.data.data.user);
      setAccountCreated(true);
      try {
        sessionStorage.removeItem('jl_last_guest_order');
      } catch {}
      toast.success('Account created and your order has been linked!');
    } catch (err: any) {
      if (err.response?.status === 409 || err.response?.data?.code === 'EMAIL_IN_USE') {
        setExistingEmailNotice(true);
        toast.info('An account already exists with this email. Sign in to view your orders.');
      } else {
        toast.error(err.response?.data?.message || 'Could not create account');
      }
    } finally {
      setCreatingAccount(false);
    }
  };

  const trackUrl = guestInfo?.phone
    ? `/track-order?orderId=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(guestInfo.phone)}`
    : `/track-order?orderId=${encodeURIComponent(orderId)}`;

  return (
    <div className="container mx-auto px-4 py-14 sm:py-20">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="border-2 border-black p-8 md:p-10 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center space-y-6">
          <div className="w-16 h-16 bg-green-500 border-2 border-black rounded-none flex items-center justify-center mx-auto text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-400 block mb-2">
              Transmission Confirmed
            </span>
            <h1 className="text-3xl font-black uppercase italic tracking-tight text-black leading-none mb-3">
              Order Received!
            </h1>
            <p className="text-xs text-neutral-600 font-medium leading-relaxed">
              Thank you for shopping with {siteName}. Our dispatch team is preparing your package for shipment.
            </p>
          </div>

          <div className="border-2 border-black p-4 bg-neutral-50 text-left space-y-1">
            <p className="text-[10px] font-black uppercase text-neutral-500">Order Reference ID:</p>
            <p className="text-sm font-black font-mono select-all text-black break-all">
              {orderId}
            </p>
            {orderId !== 'Unknown' && orderId.length >= 6 && (
              <p className="text-[10px] font-bold text-neutral-500">
                Short Code: <span className="font-mono text-black">#{orderId.slice(-6).toUpperCase()}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {isAuthenticated || accountCreated ? (
              <Link href="/account" className="flex-1">
                <Button variant="default" size="lg" className="w-full gap-2 text-xs">
                  View In Account <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link href={trackUrl} className="flex-1">
                <Button variant="default" size="lg" className="w-full gap-2 text-xs">
                  <PackageSearch className="h-4 w-4" /> Track Order
                </Button>
              </Link>
            )}
            <Link href="/shop" className="flex-1">
              <Button variant="outline" size="lg" className="w-full gap-2 text-xs">
                <ShoppingBag className="h-4 w-4" /> Keep Shopping
              </Button>
            </Link>
          </div>
        </div>

        {/* Optional 1-Step Post-Order Account Creation for Guests */}
        {!isAuthenticated && !accountCreated && guestInfo && (
          <div className="border-2 border-black p-6 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-black text-white shrink-0">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-black uppercase tracking-tight text-black">
                  Save Your Account (Optional)
                </h2>
                <p className="text-xs text-neutral-600 mt-0.5">
                  Set a password below to access full order history and faster checkout next time.
                </p>
              </div>
            </div>

            {existingEmailNotice ? (
              <div className="border border-black/20 bg-neutral-50 p-4 space-y-3 text-xs">
                <p className="font-medium text-neutral-700">
                  An account already exists with <span className="font-bold text-black">{email}</span>. You can sign in to view your account or track this order anytime using your Order ID &amp; Phone Number.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/login">
                    <Button size="sm" className="text-[10px]">
                      Sign In
                    </Button>
                  </Link>
                  <Link href={trackUrl}>
                    <Button size="sm" variant="outline" className="text-[10px]">
                      Track Order
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateAccount} className="space-y-3">
                {!guestInfo.email && (
                  <div className="space-y-1.5">
                    <Label htmlFor="post-order-email">
                      Email Address <span className="text-red-600">*</span>
                    </Label>
                    <Input
                      id="post-order-email"
                      type="email"
                      placeholder="you@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="post-order-password">
                    Create Password (min 8 chars) <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="post-order-password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>

                <Button type="submit" disabled={creatingAccount} className="w-full h-11 text-xs">
                  {creatingAccount ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Creating Account...
                    </span>
                  ) : (
                    'Create Account & Link Order'
                  )}
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center font-bold">Loading confirmation...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
