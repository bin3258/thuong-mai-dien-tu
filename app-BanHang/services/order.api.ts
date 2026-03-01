import { AxiosResponse } from "axios";
import { privateApi } from "./api";

/**
 * =========================
 * PLACE ORDER (APP)
 * =========================
 */
export const PLACE_ORDER_API = async (
  emailId: string,
  cartId: string | number,
  paymentMethod: string,
  orderData: {
    addressId?: number;
    receiverName: string;
    receiverPhone: string;
    shippingStreet: string;
    shippingWard: string;
    shippingDistrict: string;
    shippingCity: string;
    shippingCountry: string;
    shippingPincode: string;
    distanceKm: number;
  }
): Promise<AxiosResponse<any>> => {

  const url = `public/users/${emailId}/carts/${cartId}/payments/${paymentMethod}/order`;

  const payload = {
    paymentStatus: "PENDING",
    ...orderData
  };

  return privateApi.post(url, payload);
};


/**
 * =========================
 * USER - GET MY ORDERS (JWT)
 * =========================
 */
export const GET_MY_ORDERS_API = (): Promise<AxiosResponse<any>> => {
  return privateApi.get("/orders/me");
};


/**
 * =========================
 * USER - GET ORDER DETAIL
 * =========================
 */
export const GET_MY_ORDER_DETAIL_API = (
  orderId: number
): Promise<AxiosResponse<any>> => {
  return privateApi.get(`/orders/me/${orderId}`);
};


/**
 * =========================
 * USER - FILTER BY STATUS
 * =========================
 */
export const GET_MY_ORDERS_BY_STATUS = (
  status?: "PENDING" | "ACCEPTED" | "SHIPPED" | "DONE"
): Promise<AxiosResponse<any>> => {

  const url = status
    ? `/orders/me?status=${status}`
    : `/orders/me`;

  return privateApi.get(url);
};


/**
 * =========================
 * ADMIN - GET ORDERS
 * =========================
 */
export const ADMIN_GET_ORDERS = (
  sortBy = "orderDate",
  sortOrder: "ASC" | "DESC" = "DESC"
): Promise<AxiosResponse<any>> => {

  return privateApi.get(
    `/admin/orders?sortBy=${sortBy}&sortOrder=${sortOrder}`
  );
};


/**
 * =========================
 * ADMIN - GET ORDER DETAIL
 * =========================
 */
export const ADMIN_GET_ORDER_DETAIL = (
  orderId: number
): Promise<AxiosResponse<any>> => {
  return privateApi.get(`/admin/orders/${orderId}`);
};


/**
 * =========================
 * ADMIN - UPDATE STATUS
 * =========================
 */
export const ADMIN_UPDATE_ORDER_STATUS = (
  orderId: number,
  status: "ACCEPTED" | "SHIPPED" | "DONE"
): Promise<AxiosResponse<any>> => {
  return privateApi.put(
    `/admin/orders/${orderId}/status`,
    { status }
  );
};