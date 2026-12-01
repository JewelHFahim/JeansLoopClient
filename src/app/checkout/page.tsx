'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { ordersApi } from '@/lib/api';
import { ShippingForm } from './components/ShippingForm';
import { PaymentSelector } from './components/PaymentSelector';
import { OrderSummary } from './components/OrderSummary';
import { toast } from 'sonner';
import { trackInitiateCheckout, trackPurchase } from '@/lib/fpixel';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Form state
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    altPhone: '',
    street: user?.address || '',
    city: '',
    note: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'card'>('cod');
  const [bkashSenderNumber, setBkashSenderNumber] = useState('');
  const [bkashTransactionId, setBkashTransactionId] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);

  // Pre-fill user data
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        street: prev.street || user.address || '',
      }));
    }
  }, [user]);

  // Track Meta Pixel InitiateCheckout on mount
  useEffect(() => {
    if (items.length > 0) {
      trackInitiateCheckout({
        value: getTotalPrice(),
        num_items: items.reduce((sum, item) => sum + item.quantity, 0),
        content_ids: items.map((item) => item.productId),
        contents: items.map((item) => ({
          id: item.productId,
          quantity: item.quantity,
          item_price: item.price,
        })),
        currency: 'BDT',
      });
    }
  }, []);

  // Compute shipping fee based on selected district (Dhaka: ৳70, All other districts: ৳140)
  const shippingFee =
    formData.city?.trim().toLowerCase() === 'dhaka'
      ? 70
      : formData.city
      ? 140
      : 0;

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error('Your bag is empty');
      router.push('/shop');
      return;
    }

    if (!termsAccepted) {
      toast.warning('Please agree to the Terms & Conditions');
      return;
    }

    if (!formData.city) {
      toast.error('Please select your delivery district');
      return;
    }

    if (paymentMethod === 'bkash' && (!bkashSenderNumber || !bkashTransactionId)) {
      toast.error('Please provide your bKash phone number and TrxID');
      return;
    }

    setLoading(true);

    try {
      // 1. Prepare payload (works seamlessly for both logged-in users and guests)
      const trimmedEmail = formData.email.trim();
      const orderPayload = {
        orderItems: items.map((item) => ({
          productId: item.productId,
          variantSku: item.variantSku,
          name: item.name,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          image: item.image,
        })),
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.phone,
          altPhone: formData.altPhone || undefined,
          street: formData.street,
          city: formData.city,
          country: 'Bangladesh',
          note: formData.note || undefined,
        },
        ...(trimmedEmail ? { guestEmail: trimmedEmail } : {}),
        paymentMethod,
        couponCode: appliedCoupon?.code,
        bkashNumber: paymentMethod === 'bkash' ? bkashSenderNumber : undefined,
        bkashTxnId: paymentMethod === 'bkash' ? bkashTransactionId : undefined,
      };

      // 2. Dispatch to backend API
      const res = await ordersApi.create(orderPayload);
      const createdOrder = res.data.data.order;

      // Save temporary guest context for optional post-order account creation & order tracking
      if (!isAuthenticated) {
        try {
          sessionStorage.setItem(
            'jl_last_guest_order',
            JSON.stringify({
              orderId: createdOrder._id,
              name: formData.fullName.trim(),
              email: trimmedEmail,
              phone: formData.phone.trim(),
            })
          );
        } catch {}
      }

      // Track Meta Pixel Purchase event with item breakdown & deduplication key
      const purchaseValue =
        typeof createdOrder?.totalAmount === 'number' && createdOrder.totalAmount > 0
          ? createdOrder.totalAmount
          : getTotalPrice() + shippingFee;

      trackPurchase(
        {
          order_id: createdOrder._id,
          value: purchaseValue,
          num_items: items.reduce((sum, item) => sum + item.quantity, 0),
          content_ids: items.map((item) => item.productId),
          contents: items.map((item) => ({
            id: item.productId,
            quantity: item.quantity,
            item_price: item.price,
          })),
          currency: 'BDT',
        },
        createdOrder._id
      );

      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/order-success?id=${createdOrder._id}`);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to place order. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="h-10 w-64 skeleton mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 h-96 skeleton" />
          <div className="h-72 skeleton" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-sm font-bold uppercase">Your bag is empty.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Shipping & Payment */}
        <div className="lg:col-span-2 space-y-8">
          <ShippingForm formData={formData} onChange={handleFieldChange} />

          <PaymentSelector
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            bkashSenderNumber={bkashSenderNumber}
            setBkashSenderNumber={setBkashSenderNumber}
            bkashTransactionId={bkashTransactionId}
            setBkashTransactionId={setBkashTransactionId}
          />
        </div>

        {/* Right Col: Order Summary */}
        <div className="lg:col-span-1">
          <OrderSummary
            items={items}
            subtotal={getTotalPrice()}
            shippingFee={shippingFee}
            city={formData.city}
            appliedCoupon={appliedCoupon}
            setAppliedCoupon={setAppliedCoupon}
            loading={loading}
            termsAccepted={termsAccepted}
            setTermsAccepted={setTermsAccepted}
          />
        </div>
      </form>
    </div>
  );
}
