import { privateApi } from "./api";

/* =========================
   ADMIN ORDER
   ========================= */

/**
 * ADMIN - DANH SÁCH ĐƠN
 */
export const ADMIN_GET_ORDERS = (
  sortBy = "orderDate",
  sortOrder: "ASC" | "DESC" = "DESC"
) => {
  return privateApi.get(
    `/admin/orders?sortBy=${sortBy}&sortOrder=${sortOrder}`
  );
};

/**
 * ADMIN - CHI TIẾT ĐƠN
 */
export const ADMIN_GET_ORDER_DETAIL = (orderId: number) => {
  return privateApi.get(`/admin/orders/${orderId}`);
};

/**
 * ADMIN - UPDATE TRẠNG THÁI
 */
export const ADMIN_UPDATE_ORDER_STATUS = (
  orderId: number,
  status: "ACCEPTED" | "SHIPPED" | "DONE"
) => {
  return privateApi.put(`/admin/orders/${orderId}/status`, { status });
};
