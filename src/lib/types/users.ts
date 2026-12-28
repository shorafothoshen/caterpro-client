export type Role = "customer" | "manager" | "admin";

export interface PlatformUser {
  id: string; name: string; email: string; phone: string; role: Role;
  businessName?: string; location: string; isActive: boolean; joined: string; totalBookings: number;
}
/** A real user row from GET /admin/users. totalBookings is counted on
 * the server from the bookings collection, not stored on the user. */
export interface AdminUser extends Omit<PlatformUser, "totalBookings"> { totalBookings: number | null }
export interface UserProfile {
  id: string; name: string; email: string; phone: string; role: Role; image: string;
  businessName: string; businessDescription: string; address: string; isActive: boolean;
}
