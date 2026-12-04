export const ENV = {
  waNumber: import.meta.env.VITE_WA_NUMBER || "6281234567890",
  hotelName: import.meta.env.VITE_HOTEL_NAME || "Hotel on Spot",
  jamCheckin: import.meta.env.VITE_CHECKIN_TIME || "14.00",
  jamCheckout: import.meta.env.VITE_CHECKOUT_TIME || "12.00",
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:5432",
};