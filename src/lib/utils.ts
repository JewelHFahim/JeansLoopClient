import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return `৳${price.toLocaleString()}`;
}

export function buildWhatsAppUrl(
  whatsappClean?: string,
  phone?: string,
  siteName?: string
): string {
  let targetNumber = whatsappClean || '';
  if (!targetNumber && phone) {
    targetNumber = String(phone).replace(/\D/g, '');
  }
  if (!targetNumber) {
    targetNumber = '8801911209322';
  }
  if (typeof targetNumber === 'string' && targetNumber.startsWith('01') && targetNumber.length === 11) {
    targetNumber = '88' + targetNumber;
  }

  const message = encodeURIComponent(
    `Hello ${siteName || 'Fire Cutter'}, I would like to inquire about your products.`
  );
  return `https://wa.me/${targetNumber}?text=${message}`;
}
