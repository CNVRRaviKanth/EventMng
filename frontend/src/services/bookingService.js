import { apiRequest, mapBookingFromApi } from './apiClient';

export async function validateCoupon(code, subtotal) {
  return apiRequest('/api/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  });
}

export async function getUserBookings() {
  const data = await apiRequest('/api/bookings/my');
  return data.map(mapBookingFromApi);
}

export async function createBooking({ eventId, tierName, quantity, couponCode = '', paymentMethod = 'Card' }) {
  try {
    const data = await apiRequest('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        event_id: eventId,
        tier_name: tierName,
        quantity: Number(quantity),
        coupon_code: couponCode,
        payment_method: paymentMethod,
      }),
    });
    return { ok: true, booking: mapBookingFromApi(data) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function cancelBooking(bookingId) {
  try {
    const data = await apiRequest(`/api/bookings/${bookingId}/cancel`, {
      method: 'POST',
    });
    return { ok: true, booking: mapBookingFromApi(data) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
