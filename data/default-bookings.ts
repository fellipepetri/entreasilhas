import type { BookingStoreData } from "@/lib/booking-types";

export const DEFAULT_BOOKINGS_DATA: BookingStoreData = {
  updatedAt: new Date().toISOString(),
  blockedDates: [],
  bookings: []
};
