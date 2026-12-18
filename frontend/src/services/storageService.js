import {
  SEED_BOOKINGS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_EVENTS,
  SEED_NOTIFICATIONS,
  SEED_REPORTS,
  SEED_REVIEWS,
  SEED_USERS,
  SEED_WISHLISTS,
} from '../data/seedData';

export const STORAGE_KEYS = {
  INITIALIZED: 'eventmng_initialized_v4',
  USERS: 'eventmng_users',
  CURRENT_USER_ID: 'eventmng_current_user_id',
  CATEGORIES: 'eventmng_categories',
  EVENTS: 'eventmng_events',
  COUPONS: 'eventmng_coupons',
  BOOKINGS: 'eventmng_bookings',
  WISHLISTS: 'eventmng_wishlists',
  REVIEWS: 'eventmng_reviews',
  NOTIFICATIONS: 'eventmng_notifications',
  REPORTS: 'eventmng_reports',
};

export function initStorage() {
  if (localStorage.getItem(STORAGE_KEYS.INITIALIZED)) return;
  localStorage.removeItem('eventmng_initialized_v1');
  localStorage.removeItem('eventmng_initialized_v2');
  localStorage.removeItem('eventmng_initialized_v3');
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(SEED_EVENTS));
  localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(SEED_COUPONS));
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(SEED_BOOKINGS));
  localStorage.setItem(STORAGE_KEYS.WISHLISTS, JSON.stringify(SEED_WISHLISTS));
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(SEED_REVIEWS));
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_NOTIFICATIONS));
  localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(SEED_REPORTS));
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

export function resetDemoStorage() {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  initStorage();
}

export function readStore(key, fallback = []) {
  initStorage();
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
