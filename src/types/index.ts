export type Role = "customer" | "manager" | "admin";
export type BookingStatus = "pending" | "confirmed" | "preparation" | "in-progress" | "completed" | "rejected" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
export type FoodCategory = "Appetizer" | "Main Course" | "Dessert" | "Beverage";

export interface MenuItem { name: string; description: string; foodCategory: FoodCategory; image?: string }
export interface CateringPackage {
  id: string; name: string; description: string; category: string;
  image: string; images: string[]; pricePerPerson: number; minGuests: number;
  menuItems: MenuItem[]; managerName: string; businessName: string; location: string;
  rating: number; totalReviews: number; totalBookings: number;
  isFeatured?: boolean; isAvailable: boolean; isVisible: boolean; additionalInfo?: string; managerId?: string;
}
export interface Booking {
  id: string; packageId: string; packageName: string; packageImage: string; category: string;
  customerName: string; customerEmail: string; customerPhone: string;
  managerName: string; businessName: string;
  eventType: string; eventDate: string; location: string; guestCount: number;
  specialInstructions: string; pricePerPerson: number; totalAmount: number;
  status: BookingStatus; paymentStatus: PaymentStatus; customerId?: string; managerId?: string; createdAt?: string;
  // Real API bookings carry the package menu snapshot from booking time.
  packageSnapshot?: { menuItems: MenuItem[] };
}
export interface Payment {
  id: string; bookingId: string; customerName: string; managerName: string; businessName: string;
  amount: number; method: string; tranId: string; status: PaymentStatus; date: string;
  customerId?: string; managerId?: string; currency?: string; paidAt?: string | null;
}
export interface DemoUser {
  id: string; name: string; email: string; phone: string; role: Role;
  businessName?: string; location: string; isActive: boolean; joined: string; totalBookings: number;
}
/** A real user row from GET /admin/users (totalBookings is not stored on
 * the user document, so the UI shows "-" for it in real mode). */
export interface AdminUser extends Omit<DemoUser, "totalBookings"> { totalBookings: number | null }
export interface UserProfile {
  id: string; name: string; email: string; phone: string; role: Role; image: string;
  businessName: string; businessDescription: string; address: string; isActive: boolean;
}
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
export interface Category { id: string; name: string; slug: string; description: string; image: string; packageCount: number }
