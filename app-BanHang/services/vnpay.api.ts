import axios from "axios";

// IP NodeJS VNPay server
const BASE_URL = "http://192.168.1.98:3000";

export async function CREATE_VNPAY_PAYMENT(
  amount: number,
  cartId: string | number,
  email: string,
  returnUrl: string,
  payload: any
) {
  try {
    const response = await axios.post(`${BASE_URL}/create-payment`, {
      amount: Number(amount),
      cartId: Number(cartId),
      email,
      returnUrl,
      payload
    });

    return response.data.url;
  } catch (error: any) {
    console.error(
      "❌ Lỗi kết nối Server thanh toán:",
      error.response?.data || error.message
    );
    return null;
  }
}
