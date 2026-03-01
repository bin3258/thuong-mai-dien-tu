import { privateApi } from "./api";

export const GET_MY_PROFILE = () => {
  return privateApi.get("/users/me");
};

/** CẬP NHẬT THÔNG TIN USER */
export const UPDATE_MY_PROFILE = (userId: number, data: any) => {
  return privateApi.put(`/public/users/${userId}`, data);
};