import type { PaymentStatus } from "@/lib/types/bookings";

export interface Payment {
  id: string; bookingId: string; customerName: string; managerName: string; businessName: string;
  amount: number; method: string; tranId: string; status: PaymentStatus; date: string;
  customerId?: string; managerId?: string; currency?: string; paidAt?: string | null;
}
