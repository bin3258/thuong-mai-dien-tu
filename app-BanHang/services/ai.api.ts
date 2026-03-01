import axios, { AxiosError } from "axios";

/* =====================================================
   CONFIG
   ===================================================== */

/**
 * ⚠️ BẮT BUỘC:
 * - Dùng IP máy chạy Flask
 * - KHÔNG dùng localhost trong mobile / expo
 */
const AI_BASE_URL = "http://192.168.226.1:5000";

/* =====================================================
   AXIOS INSTANCE
   ===================================================== */

export const aiApi = axios.create({
  baseURL: AI_BASE_URL,
  timeout: 15000, // 15s vì Gemini có thể trả lời chậm
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/* =====================================================
   ASK AI
   ===================================================== */

/**
 * Gửi câu hỏi tới AI Flask (Gemini)
 */
export const askAI = async (message: string): Promise<{
  status: "success" | "error";
  reply?: string;
  message?: string;
}> => {
  try {
    const response = await aiApi.post("/ask", {
      message: message.trim(),
    });

    return response.data;
  } catch (error) {
    const err = error as AxiosError<any>;

    console.error("🤖 AI API ERROR:", {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data,
    });

    return {
      status: "error",
      message:
        err.response?.data?.message ||
        "Không thể kết nối tới máy chủ AI",
    };
  }
};
