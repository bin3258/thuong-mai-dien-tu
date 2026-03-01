import React, { useEffect, useState } from "react";
import { BASE_URL } from "@/services/api";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import {
  getReviewsByProduct,
  createReview,
  updateReview,
  GET_REVIEW_IMAGE,
  uploadReviewImages,
} from "@/services/review.api";

/* ================= TYPES ================= */
interface ReviewType {
  reviewId: number;
  userName: string;
  userEmail: string;
  rating: number;
  content: string;
  createdAt: string;
  imageUrls: string[];
  adminReply?: string;
}

interface Props {
  productId: number;
  currentUserEmail?: string;
}

/* ================= COMPONENT ================= */
export default function ReviewSection({
  productId,
  currentUserEmail,
}: Props) {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [reviews, setReviews] = useState<ReviewType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingReviewId, setEditingReviewId] =
    useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [serverImages, setServerImages] = useState<string[]>([]);
  const [localImages, setLocalImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  /* ================= FETCH ================= */
  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await getReviewsByProduct(productId);
      console.log("🔥 REVIEWS RAW DATA:", data);
      setReviews(data || []);
    } catch (err) {
      console.log("Fetch review error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  /* ================= OPEN MODAL ================= */
  const openCreate = () => {
    setEditingReviewId(null);
    setRating(5);
    setContent("");
    setServerImages([]);
    setLocalImages([]);

    setModalVisible(true);
  };

  const openEdit = (item: ReviewType) => {
    setEditingReviewId(item.reviewId);
    setRating(item.rating);
    setContent(item.content);
    setServerImages(item.imageUrls || []);
    setLocalImages([]);
    setModalVisible(true);
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert("Vui lòng nhập nội dung");
      return;
    }

    try {
      setSubmitting(true);

      if (editingReviewId) {
        await updateReview(editingReviewId, content, rating);

        // ✅ CHỈ upload khi có ảnh mới
        if (localImages.length > 0) {
          await uploadReviewImages(editingReviewId, localImages);
        }

        Alert.alert("Thành công", "Cập nhật thành công!");
      } else {
        const review = await createReview(
          productId,
          rating,
          content
        );

        if (localImages.length > 0) {
          await uploadReviewImages(
            review.reviewId,
            localImages
          );
        }

        Alert.alert("Thành công", "Đánh giá thành công!");
      }

      await fetchReviews();

      setServerImages([]);
      setLocalImages([]);
      setContent("");
      setEditingReviewId(null);
      setModalVisible(false);
    } catch (err) {
      Alert.alert("Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= FORMAT DATE ================= */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const diff = Math.floor(
      (Date.now() - date.getTime()) /
      (1000 * 60 * 60 * 24)
    );

    if (diff === 0) return "Hôm nay";
    if (diff === 1) return "1 ngày trước";
    return `${diff} ngày trước`;
  };

  /* ================= IMAGE PICKER ================= */
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      const selected = result.assets.map((a) => a.uri);

      // 🔥 Nếu đang edit → xóa ảnh server khỏi UI
      if (editingReviewId) {
        setServerImages([]);
      }

      setLocalImages(selected);
    }
  };
  if (loading) {
    return (
      <View style={{ padding: 20 }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            Đánh giá sản phẩm
          </Text>
          <Text style={styles.count}>
            {reviews.length} đánh giá
          </Text>
        </View>

        <TouchableOpacity
          style={styles.writeBtn}
          onPress={openCreate}
        >
          <Text style={styles.writeText}>
            Viết đánh giá
          </Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      {reviews.map((item) => {
        const isOwner =
          currentUserEmail?.trim().toLowerCase() ===
          item.userEmail?.trim().toLowerCase();

        return (
          <View
            key={item.reviewId}
            style={styles.reviewCard}
          >
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.userName?.charAt(0) || "U"}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>
                  {item.userName}
                </Text>

                <View style={styles.starRow}>
                  {Array.from({ length: 5 }).map(
                    (_, i) => (
                      <Ionicons
                        key={i}
                        name={
                          i < item.rating
                            ? "star"
                            : "star-outline"
                        }
                        size={14}
                        color="#f59e0b"
                      />
                    )
                  )}
                </View>

                <Text style={styles.dateText}>
                  {formatDate(item.createdAt)}
                </Text>
              </View>

              {isOwner && (
                <TouchableOpacity
                  style={styles.updateBtn}
                  onPress={() => openEdit(item)}
                >
                  <Text style={styles.updateText}>
                    Cập nhật
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.reviewContent}>
              {item.content}
            </Text>

            {item.imageUrls?.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ alignItems: "center" }}
                style={{ marginTop: 8 }}
              >
                {item.imageUrls.map((img, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => {
                      setPreviewImages(
                        item.imageUrls.map(
                          (url) => `${BASE_URL}${url}`
                        )
                      );
                      setPreviewIndex(i);
                      setPreviewVisible(true);
                    }}
                  >
                    <Image
                      source={{ uri: `${BASE_URL}${img}` }}
                      style={styles.reviewImage}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {item.adminReply && (
              <View style={styles.replyBox}>
                <Text style={styles.replyTitle}>
                  Phản hồi từ Shop
                </Text>
                <Text style={styles.replyText}>
                  {item.adminReply}
                </Text>
              </View>
            )}
          </View>
        );
      })}

      {/* MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {editingReviewId
                ? "Cập nhật đánh giá"
                : "Viết đánh giá"}
            </Text>

            <View style={styles.starPicker}>
              {Array.from({ length: 5 }).map(
                (_, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() =>
                      setRating(i + 1)
                    }
                  >
                    <Ionicons
                      name={
                        i < rating
                          ? "star"
                          : "star-outline"
                      }
                      size={28}
                      color="#f59e0b"
                    />
                  </TouchableOpacity>
                )
              )}
            </View>

            <TextInput
              multiline
              placeholder="Chia sẻ cảm nhận của bạn..."
              value={content}
              onChangeText={setContent}
              style={styles.input}
            />

            <ScrollView horizontal>
              {serverImages.map((img, i) => (
                <Image
                  key={`server-${i}`}
                  source={{ uri: `${BASE_URL}${img}` }}
                  style={styles.previewImage}
                />
              ))}

              {localImages.map((img, i) => (
                <Image
                  key={`local-${i}`}
                  source={{ uri: img }}
                  style={styles.previewImage}
                />
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.imageBtn}
              onPress={pickImage}
            >
              <Text style={{ color: "#444" }}>
                + Sửa ảnh
              </Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() =>
                  setModalVisible(false)
                }
              >
                <Text style={styles.cancelText}>
                  Hủy
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmit}
                disabled={submitting}
              >
                <Text style={{ color: "#fff" }}>
                  {editingReviewId
                    ? "Lưu"
                    : "Gửi"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

        </View>

      </Modal>
      <Modal visible={previewVisible} transparent animationType="fade">
        <View style={styles.fullscreenOverlay}>
          <ScrollView
            horizontal
            pagingEnabled
            contentOffset={{ x: previewIndex * 400, y: 0 }}
            showsHorizontalScrollIndicator={false}
          >
            {previewImages.map((img, index) => (
              <Image
                key={index}
                source={{ uri: img }}
                style={styles.fullscreenImage}
              />
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.closePreview}
            onPress={() => setPreviewVisible(false)}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
        </View>
      </Modal>
    </View>

  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: { fontSize: 18, fontWeight: "700" },
  count: { color: "#9ca3af" },
  writeBtn: {
    backgroundColor: "#111",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  writeText: { color: "#fff", fontSize: 13 },
  reviewCard: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
  },
  userRow: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  avatarText: { color: "#fff", fontWeight: "700" },
  userName: { fontWeight: "600" },
  starRow: { flexDirection: "row", marginTop: 3 },
  dateText: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 3,
  },
  reviewContent: {
    marginTop: 6,
    color: "#333",
  },
  reviewImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 8,
  },
  updateBtn: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  updateText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
  },
  replyBox: {
    marginTop: 10,
    backgroundColor: "#f3f4f6",
    padding: 10,
    borderRadius: 10,
  },
  replyTitle: { fontWeight: "600" },
  replyText: { color: "#555" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    padding: 20,
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  starPicker: {
    flexDirection: "row",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 10,
    height: 90,
    marginBottom: 10,
  },
  previewImage: {
    width: 65,
    height: 65,
    borderRadius: 8,
    marginRight: 8,
  },
  imageBtn: {
    paddingVertical: 6,
    alignItems: "center",
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: "row",
    marginTop: 10,
  },
  cancelBtn: {
    flex: 1,
    marginRight: 8,
    padding: 12,
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
  },
  cancelText: {
    color: "#333",
    fontWeight: "500",
  },
  submitBtn: {
    flex: 1,
    marginLeft: 8,
    padding: 12,
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#111",
  },

  fullscreenOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
  },

  fullscreenImage: {
    width: 400,
    height: "100%",
    resizeMode: "contain",
  },

  closePreview: {
    position: "absolute",
    top: 50,
    right: 20,
  },
});