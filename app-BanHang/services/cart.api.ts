import { privateApi } from "./api";

// 1. Lấy giỏ hàng
export const GET_MY_CART = () => {
  return privateApi.get("/cart/me");
};

// 2. Thêm sản phẩm vào giỏ (Bạn đang thiếu hàm này dẫn đến lỗi ảnh 71e323)
export const ADD_PRODUCT_TO_CART = (productId: number, quantity: number) => {
  return privateApi.post(`/cart/me/product/${productId}/quantity/${quantity}`);
};

// 3. Cập nhật số lượng
export const UPDATE_CART_PRODUCT = (productId: number, quantity: number) => {
  return privateApi.put(`/cart/me/product/${productId}/quantity/${quantity}`);
};

// 4. Xóa từng sản phẩm (Ảnh 710966: dùng privateApi thay vì api)
export const REMOVE_PRODUCT_FROM_CART = (productId: number) => {
  return privateApi.delete(`/cart/me/product/${productId}`);
};

// 5. Xóa sạch giỏ hàng
export const CLEAR_MY_CART = () => {
  return privateApi.delete("/cart/me");
};

