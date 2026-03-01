import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
});

export const CALCULATE_SHIPPING = async (city: string) => {
  return API.post("/public/shipping/calculate", {
    shippingCity: city,
  });
};