import express from "express";
import cors from "cors";
import "dotenv/config";
import axios from "axios";
import { VNPay } from "vnpay";

const app = express();

/* ===================== CONFIG ===================== */
app.use(cors());
app.use(express.json());

const SERVER_IP = "192.168.1.98";
const EXPRESS_PORT = 3000;
const SPRING_API_BASE = `http://${SERVER_IP}:8080/api`;

/* ===================== INIT VNPAY ===================== */
const vnpay = new VNPay({
  tmnCode: process.env.VNP_TMN_CODE,
  secureSecret: process.env.VNP_HASH_SECRET,
  vnpayHost: process.env.VNP_URL,
  testMode: true,
});

/* ===================== CREATE PAYMENT ===================== */
app.post("/create-payment", async (req, res) => {
  try {
    const { amount, cartId, email, returnUrl, payload } = req.body;

    if (!amount || !cartId || !email || !returnUrl) {
      return res.status(400).json({ message: "Thiếu dữ liệu thanh toán" });
    }

    const ipAddr =
      req.headers["x-forwarded-for"] ||
      req.socket.remoteAddress ||
      "127.0.0.1";

    // Encode returnUrl vào txnRef
    const encodedReturnUrl = Buffer.from(returnUrl).toString("base64");
    const txnRef = `${cartId}_${Date.now()}_${encodedReturnUrl}`;

    // 1️⃣ Tạo order pending bên Spring
    await axios.post(
      `${SPRING_API_BASE}/public/vnpay/create-order`,
      {
        email,
        cartId: Number(cartId),
        payment: {
          txnRef,
          paymentMethod: "VNPAY",
        },
        ...payload,
      },
      { timeout: 8000 }
    );

    // 2️⃣ Tạo link thanh toán
    const paymentUrl = vnpay.buildPaymentUrl({
      vnp_Amount: Number(amount),
      vnp_IpAddr: String(ipAddr),
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: `Thanh toan gio hang ${cartId}`,
      vnp_OrderType: "other",
      vnp_ReturnUrl: `http://${SERVER_IP}:${EXPRESS_PORT}/vnpay-return`,
    });

    return res.json({ url: paymentUrl });
  } catch (err) {
    console.error("VNPay Error:", err.message);
    return res.status(500).json({ message: "Lỗi tạo thanh toán" });
  }
});

/* ===================== VNPAY RETURN ===================== */
app.get("/vnpay-return", async (req, res) => {
  try {
    const isValid = vnpay.verifyReturnUrl(req.query);

    const responseCode = req.query.vnp_ResponseCode;
    const transactionStatus = req.query.vnp_TransactionStatus;
    const txnRef = req.query.vnp_TxnRef;

    if (!txnRef) {
      return res.status(400).send("Thiếu txnRef");
    }

    // Parse txnRef
    const parts = txnRef.split("_");
    const cartId = Number(parts[0]);
    const returnUrl = Buffer.from(parts[2], "base64").toString("utf-8");
    const amount = Number(req.query.vnp_Amount) / 100;

    console.log("Return URL decoded:", returnUrl);

    /* ========= ❌ Sai chữ ký ========= */
    if (!isValid) {
      const failUrl = `${returnUrl}?status=invalid-signature`;
      console.log("Redirect:", failUrl);
      return res.redirect(failUrl);
    }

    /* ========= ❌ Thanh toán thất bại ========= */
    if (responseCode !== "00" || transactionStatus !== "00") {
      const failUrl = `${returnUrl}?status=failed&cartId=${cartId}`;
      console.log("Redirect:", failUrl);
      return res.redirect(
        `appbanhang://payment-failed?reason=failed&cartId=${cartId}`
      );;
    }

    /* ========= ✅ Thanh toán thành công ========= */
    await axios.post(
      `${SPRING_API_BASE}/public/vnpay/confirm`,
      { txnRef },
      { timeout: 8000 }
    );

    const successUrl = `${returnUrl}?status=success&cartId=${cartId}&total=${amount}`;
    console.log("Redirect:", successUrl);

    return res.redirect(successUrl);
  } catch (err) {
    console.error("VNPay return error:", err.message);
    return res.status(500).send("Lỗi xử lý giao dịch.");
  }
});

/* ===================== START SERVER ===================== */
app.listen(EXPRESS_PORT, "0.0.0.0", () => {
  console.log("----------------------------------------------");
  console.log("🚀 Node.js VNPay Server running");
  console.log(`📍 Local   : http://localhost:${EXPRESS_PORT}`);
  console.log(`📍 Network : http://${SERVER_IP}:${EXPRESS_PORT}`);
  console.log("----------------------------------------------");
});