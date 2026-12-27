export type Role = "customer" | "manager" | "admin";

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
