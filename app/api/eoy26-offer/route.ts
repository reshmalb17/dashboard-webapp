export const runtime = 'edge';

import { NextRequest } from 'next/server';
import { proxyWorkerResponse } from '@/lib/server-api';

// Thin proxy to the Worker's GET /api/eoy26-offer (Year-End Sale auto-apply).
// Returns the personal promo code for (email, interval) in the same shape as
// /api/validate-coupon; the base64 envelope is passed through untouched.
// Same reason as validate-coupon: the worker is called server-side so its host-only
// cookies / security checks behave exactly like the other checkout routes.

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = (searchParams.get('email') || '').trim();
  const interval = (searchParams.get('interval') || '').trim().toLowerCase();
  const plan = (searchParams.get('plan') || '').trim().toLowerCase();

  const qs = new URLSearchParams();
  if (email) qs.set('email', email);
  if (interval === 'monthly' || interval === 'yearly') qs.set('interval', interval);
  if (plan) qs.set('plan', plan);

  return proxyWorkerResponse(`/api/eoy26-offer?${qs.toString()}`, {
    method: 'GET',
    cookies: request.headers.get('cookie') || '',
  });
}
