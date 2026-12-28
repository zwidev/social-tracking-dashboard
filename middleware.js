import { next } from '@vercel/functions';
import { authorize } from './lib/auth.js';

export const config = {
  runtime: 'nodejs',
  // No matcher: Routing Middleware runs on every request, including
  // /, /index.html, /data.json, and other static files.
};

export default async function middleware(request) {
  const denied = await authorize(request, process.env.DASHBOARD_PASSWORD);
  if (denied) return denied;
  return next();
}
