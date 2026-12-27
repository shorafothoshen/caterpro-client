"use server";
import { getApiBaseUrl } from "@/lib/core/api-url";
import { authedLoad } from "@/lib/core/helpers";
import { normalizePaymentList } from "@/lib/api/normalize";

const BASE_URL = getApiBaseUrl();

// payments related apis

/** GET /payments/history/:userId - the customer themself, or admin. */
export const loadMyPayments = async (userId: string) =>
  authedLoad(`${BASE_URL}/payments/history/${encodeURIComponent(userId)}?limit=100`, normalizePaymentList);
/** GET /payments/manager/my */
export const loadManagerPayments = async () =>
  authedLoad(`${BASE_URL}/payments/manager/my?limit=100`, normalizePaymentList);
/** GET /admin/transactions (admin) */
export const loadAdminTransactions = async (limit = 100) =>
  authedLoad(`${BASE_URL}/admin/transactions?limit=${limit}`, normalizePaymentList);
