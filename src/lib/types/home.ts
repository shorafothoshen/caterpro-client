import type { Booking } from "@/lib/types/bookings";

export interface AdminStats {
  totalUsers: number; totalCustomers: number; totalManagers: number; totalAdmins: number;
  totalPackages: number; totalBookings: number; totalRevenue: number; totalPaidPayments: number;
  monthlyRevenue: { year: number; month: number; revenue: number; payments: number }[];
  bookingStatusDistribution: { status: string; count: number }[];
  popularPackages: { packageId: string; packageName: string; totalBookings: number; totalAmount: number }[];
  awaitingPaymentCount: number; awaitingPayment: Booking[];
}
export interface HomeStats {
  totalPackages: number; averageRating: number; completedEvents: number;
  totalCustomers: number; totalManagers: number; totalCategories: number;
}
export interface Testimonial { name: string; event: string; rating: number; text: string }
export interface MonthlyPoint { month: string; bookings: number; revenue: number }
export interface StatusSlice { name: string; value: number; color: string }
export interface ContactPayload { name: string; email: string; subject: string; message: string }
