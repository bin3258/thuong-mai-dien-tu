import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CALCULATE_SHIPPING } from "../../services/shipping.api";

import { CLEAR_MY_CART } from "../../services/cart.api";
import { PLACE_ORDER_API } from "../../services/order.api";
import { GET_MY_PROFILE } from "../../services/user.api";
import { CREATE_VNPAY_PAYMENT } from "../../services/vnpay.api";

export default function CheckoutScreen() {
  const params = useLocalSearchParams();
  const subTotal = Number(params.subTotal || 0);
  const [shippingFee, setShippingFee] = useState(0);
  const finalTotal = subTotal + shippingFee;
  const cartId = String(params.cartId || "");
  const email = String(params.email || "");
  const [calculatedShippingFee, setCalculatedShippingFee] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [distanceKm, setDistanceKm] = useState(0);
  const [paymentMethod, setPaymentMethod] =
    useState<"COD" | "VNPAY">("COD");

  const [addressMode, setAddressMode] =
    useState<"DEFAULT" | "NEW">("DEFAULT");

  const [profile, setProfile] = useState<any>(null);
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [street, setStreet] = useState("");
  const [ward, setWard] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Vietnam");
  const [pincode, setPincode] = useState("");

  /* ================= LOAD PROFILE ================= */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await GET_MY_PROFILE();
        const user = res.data;
        setProfile(user);

        if (user?.address) {
          const addr = user.address;

          setReceiverName(`${user.firstName} ${user.lastName}`);
          setReceiverPhone(user.mobileNumber);
          setStreet(addr.street || "");
          setWard(addr.state || "");
          setDistrict(addr.city || "");
          setCity(addr.city || "");
          setCountry(addr.country || "Vietnam");
          setPincode(addr.pincode || "");
        }
      } catch (err) {
        console.log("Load profile error:", err);
      } finally {
        setLoadingProfile(false);
      }
    };

    loadProfile();
  }, []);
  useEffect(() => {
    if (city) {
      CALCULATE_SHIPPING(city)
        .then((res) => {
          setShippingFee(res.data.shippingFee);
          setDistanceKm(res.data.distanceKm);
        })
        .catch(() => {
          setShippingFee(0);
        });
    }
  }, [city]);
  /* ================= TOGGLE ADDRESS ================= */
  const toggleAddressMode = () => {
    if (addressMode === "DEFAULT") {
      // chuyển sang nhập mới -> reset form
      setReceiverName("");
      setReceiverPhone("");
      setStreet("");
      setWard("");
      setDistrict("");
      setCity("");
      setCountry("Vietnam");
      setPincode("");
      setAddressMode("NEW");
    } else {
      // quay lại mặc định -> load lại từ profile
      if (profile?.address) {
        const addr = profile.address;

        setReceiverName(`${profile.firstName} ${profile.lastName}`);
        setReceiverPhone(profile.mobileNumber);
        setStreet(addr.street || "");
        setWard(addr.state || "");
        setDistrict(addr.city || "");
        setCity(addr.city || "");
        setCountry(addr.country || "Vietnam");
        setPincode(addr.pincode || "");
      }

      setAddressMode("DEFAULT");
    }
  };

  /* ================= CONFIRM ORDER ================= */
  const handleConfirmOrder = async () => {
    try {
      setLoading(true);

      let payload: any = { distanceKm: distanceKm };

      if (addressMode === "DEFAULT" && profile?.address) {
        payload.addressId = profile.address.addressId;
      } else {
        payload = {
          ...payload,
          receiverName,
          receiverPhone,
          shippingStreet: street,
          shippingWard: ward,
          shippingDistrict: district,
          shippingCity: city,
          shippingCountry: country,
          shippingPincode: pincode,
        };
      }
      if (paymentMethod === "VNPAY") {

        const returnUrl = "appbanhang://success";

        const url = await CREATE_VNPAY_PAYMENT(
          finalTotal,
          Number(cartId),
          email,
          returnUrl,
          payload,
        );

        if (url) await Linking.openURL(url);

        return;
      }
      const res = await PLACE_ORDER_API(
        email,
        cartId,
        "COD",
        payload
      );
      setCalculatedShippingFee(res.data.shippingFee);
      if (res.status === 200 || res.status === 201) {
        await CLEAR_MY_CART();
        router.replace("/success");
      }
    } catch (err: any) {
      Alert.alert(
        "Lỗi",
        err.response?.data?.message || "Đặt hàng thất bại"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/cart")}>
          <Ionicons name="arrow-back" size={22} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* ADDRESS */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>
              Địa chỉ nhận hàng
            </Text>
            <TouchableOpacity onPress={toggleAddressMode}>
              <Text style={styles.linkText}>
                {addressMode === "DEFAULT"
                  ? "Thay đổi"
                  : "Dùng mặc định"}
              </Text>
            </TouchableOpacity>
          </View>

          {addressMode === "DEFAULT" && profile?.address ? (
            <>
              <Text style={styles.receiver}>
                {receiverName} | {receiverPhone}
              </Text>
              <Text style={styles.address}>
                {street}, {ward}, {district}, {city}
              </Text>
            </>
          ) : (
            <>
              <Input placeholder="Tên người nhận" value={receiverName} onChangeText={setReceiverName} />
              <Input placeholder="Số điện thoại" value={receiverPhone} onChangeText={setReceiverPhone} />
              <Input placeholder="Số nhà, đường" value={street} onChangeText={setStreet} />
              <Input placeholder="Phường/Xã" value={ward} onChangeText={setWard} />
              <Input placeholder="Quận/Huyện" value={district} onChangeText={setDistrict} />
              <Input placeholder="Thành phố" value={city} onChangeText={setCity} />
            </>
          )}
        </View>

        {/* TOTAL */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tổng thanh toán</Text>
          <Text style={styles.totalPrice}>
            {finalTotal.toLocaleString("vi-VN")} đ
          </Text>
          <Text style={styles.ship}>
            Phí ship: {shippingFee.toLocaleString("vi-VN")} đ
          </Text>
        </View>

        {/* PAYMENT */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Phương thức</Text>
          <PaymentItem
            title="Thanh toán khi nhận hàng"
            active={paymentMethod === "COD"}
            onPress={() => setPaymentMethod("COD")}
          />
          <PaymentItem
            title="Thanh toán VNPay"
            active={paymentMethod === "VNPAY"}
            onPress={() => setPaymentMethod("VNPAY")}
          />
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.payBtn}
        onPress={handleConfirmOrder}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.payText}>
            Thanh toán {finalTotal.toLocaleString("vi-VN")} đ
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

/* ================= COMPONENTS ================= */

const Input = (props: any) => (
  <TextInput
    {...props}
    style={styles.input}
    placeholderTextColor="#9ca3af"
  />
);

const PaymentItem = ({ title, active, onPress }: any) => (
  <TouchableOpacity style={styles.paymentRow} onPress={onPress}>
    <Text style={{ fontSize: 14 }}>{title}</Text>
    {active && (
      <Ionicons
        name="checkmark-circle"
        size={22}
        color="#2563eb"
      />
    )}
  </TouchableOpacity>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f3f4f6" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fff",
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
  },

  linkText: {
    color: "#2563eb",
    fontWeight: "500",
  },

  receiver: {
    fontSize: 14,
    fontWeight: "500",
  },

  address: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 4,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    fontSize: 14,
  },

  totalPrice: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2563eb",
    marginTop: 6,
  },

  ship: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 4,
  },

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },

  payBtn: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },

  payText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
