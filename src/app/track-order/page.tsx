'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { PackageSearch, Loader2, ArrowLeft, Truck, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ordersApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import type { TrackedOrder } from '@/lib/api-types';
import { toast } from 'sonner';

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get('orderId') || '';
  const initialPhone = searchParams.get('phone') || '';

  const [orderId, setOrderId] = useState(initialOrderId);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const runLookup = async (idToFind: string, phoneToFind: string) => {
    const cleanId = idToFind.trim();
    const cleanPhone = phoneToFind.trim();
    if (!cleanId || !cleanPhone) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await ordersApi.track(cleanId, cleanPhone);
      setOrder(res.data.data);
    } catch (err: any) {
      setOrder(null);
      const message =
        err.response?.data?.message ||
        'No matching order found. Please check your Order ID and phone number.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId && initialPhone) {
      runLookup(initialOrderId, initialPhone);
    }
  }, [initialOrderId, initialPhone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim() || !phone.trim()) {
      toast.error('Please enter both your Order ID and Phone Number');
      return;
    }
    await runLookup(orderId, phone);
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="border-b border-black/15 pb-4 mb-8 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block mb-1">
            Guest &amp; Customer Dispatch
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-black leading-none">
            Track Your Order
          </h1>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-black hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Shop
        </Link>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="border-2 border-black p-6 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 mb-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="track-order-id">
              Order ID or Short Code <span className="text-red-600">*</span>
            </Label>
            <Input
              id="track-order-id"
              placeholder="e.g. #A1B2C3 or full order ID"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="track-phone">
              Phone Number <span className="text-red-600">*</span>
            </Label>
            <Input
              id="track-phone"
              type="tel"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full sm:w-auto gap-2 h-11 px-8 text-xs">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Checking Status...
            </>
          ) : (
            <>
              <PackageSearch className="h-4 w-4" /> Track Order
            </>
          )}
        </Button>

        {errorMsg && (
          <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-2">
            {errorMsg}
          </p>
        )}
      </form>

      {/* Tracked Order Result */}
      {order && (
        <div className="border-2 border-black p-6 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-black/15 pb-4 gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                Order #{order._id.slice(-6).toUpperCase()}
              </p>
              <p className="text-xs font-mono text-neutral-500 mt-0.5 break-all">{order._id}</p>
              <p className="text-[11px] text-neutral-500 mt-1">
                Placed on{' '}
                {new Date(order.createdAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider">
                {order.status}
              </span>
              <span
                className={`px-2.5 py-1 text-[10px] font-black uppercase border border-black ${
                  order.isPaid ? 'bg-green-100 text-green-800' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {order.isPaid ? 'PAID' : order.paymentMethod.toUpperCase()}
              </span>
            </div>
          </div>

          {order.trackingNumber && (
            <div className="flex items-center gap-2 bg-neutral-50 border border-black/20 px-4 py-3 text-xs">
              <Truck className="h-4 w-4 text-black shrink-0" />
              <span className="font-bold uppercase text-neutral-500">Courier Tracking:</span>
              <span className="font-mono font-black text-black select-all">
                {order.trackingNumber}
              </span>
            </div>
          )}

          {/* Status Timeline */}
          {order.statusHistory && order.statusHistory.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-xs font-black uppercase tracking-wider text-black">
                Status Updates
              </h2>
              <div className="space-y-2 border-l-2 border-black pl-4">
                {order.statusHistory.map((step, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      {step.status === 'DELIVERED' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-neutral-500 shrink-0" />
                      )}
                      <span className="font-bold uppercase text-black">{step.status}</span>
                      {step.note && <span className="text-neutral-500">— {step.note}</span>}
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                      {new Date(step.changedAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="space-y-3 border-t border-black/15 pt-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-black">
              Items ({order.items.length})
            </h2>
            <div className="divide-y divide-black/10 border border-black/15">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3">
                  <div className="relative h-14 w-12 bg-neutral-100 border border-black/10 shrink-0 overflow-hidden">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-black truncate">{item.name}</p>
                    <p className="text-[10px] font-bold uppercase text-neutral-500">
                      {item.size ? `Size: ${item.size}` : ''}
                      {item.color && item.color !== 'Default' ? ` · ${item.color}` : ''} ×{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-black text-black">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Total */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-black/15 pt-4 text-xs">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400 mb-1">
                Delivery Destination
              </p>
              <p className="font-bold text-black">{order.shippingAddress.fullName}</p>
              <p className="text-neutral-600">
                {order.shippingAddress.street}, {order.shippingAddress.city}
              </p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-neutral-500">
                Items: <span className="font-bold text-black">{formatPrice(order.itemsPrice)}</span>
              </p>
              <p className="text-neutral-500">
                Delivery:{' '}
                <span className="font-bold text-black">{formatPrice(order.shippingPrice)}</span>
              </p>
              {order.discountAmount > 0 && (
                <p className="text-green-600 font-bold">
                  Discount: -{formatPrice(order.discountAmount)}
                </p>
              )}
              <p className="text-sm font-black text-black pt-1">
                Total: {formatPrice(order.totalAmount)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-16 text-center text-xs font-bold uppercase">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
