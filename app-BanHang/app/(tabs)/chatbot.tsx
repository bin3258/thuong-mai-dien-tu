import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { GET_PRODUCT_IMAGE } from "../../services/product.api";

/* ================= CONFIG ================= */
const AI_API_URL = "http://192.168.226.1:5000/ask";

/* ================= TYPES ================= */
type ChatProduct = {
    productId: number;
    productName: string;
    image?: string;
    price?: number;
};

type Message = {
    id: string;
    sender: "user" | "bot";
    text?: string;
    products?: ChatProduct[];
    timestamp: Date;
};

export default function ChatbotScreen() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "init",
            sender: "bot",
            text: "Chào bạn 👋 Tôi là trợ lý ảo. Bạn cần tìm sản phẩm gì hôm nay?",
            timestamp: new Date(),
        },
    ]);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const listRef = useRef<FlatList<Message>>(null);

    useEffect(() => {
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }, [messages, loading]);

    /* ================= SEND MESSAGE ================= */
    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userText = input.trim();

        const userMsg: Message = {
            id: Date.now().toString(),
            sender: "user",
            text: userText,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch(AI_API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userText,
                    // email: userEmail (nếu muốn AI biết giỏ hàng)
                }),
            });

            const json = await res.json();
            const aiData = json?.data;

            /* ===== MAP PRODUCTS (CHỐNG AI TRẢ SAI) ===== */
            const products: ChatProduct[] =
                aiData?.products
                    ?.filter((p: any) => typeof p.productId === "number")
                    .map((p: any) => {
                        let fileName = p.image;
                        if (fileName && fileName.includes("http")) {
                            const parts = fileName.split("/");
                            fileName = parts[parts.length - 1];
                        }

                        return {
                            productId: p.productId, // 🔥 QUAN TRỌNG
                            productName: p.name,
                            image: fileName,
                            price: p.price,
                        };
                    }) ?? [];

            const botMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: "bot",
                text:
                    aiData?.answer ||
                    (products.length > 0
                        ? "Đây là các sản phẩm phù hợp với bạn:"
                        : "Tôi chưa tìm thấy sản phẩm phù hợp."),
                products,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, botMsg]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    id: "error",
                    sender: "bot",
                    text: "⚠️ Không thể kết nối tới server AI.",
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    /* ================= PRODUCT CARD ================= */
    const renderProductCard = (product: ChatProduct) => (
        <TouchableOpacity
            key={product.productId}
            style={styles.productCard}
            activeOpacity={0.7}
            onPress={() =>
                router.push({
                    pathname: "/product-detail",
                    params: { id: product.productId },
                })
            }
        >
            <Image
                source={
                    product.image
                        ? { uri: GET_PRODUCT_IMAGE(product.image) }
                        : require("../../assets/images/image-not-found.png")
                }
                style={styles.productImage}
            />
            <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={1}>
                    {product.productName}
                </Text>
                <Text style={styles.productPrice}>
                    {product.price?.toLocaleString()} đ
                </Text>
                <View style={styles.viewDetailBtn}>
                    <Text style={styles.viewDetailText}>Xem chi tiết</Text>
                    <Ionicons name="arrow-forward" size={12} color="#4F46E5" />
                </View>
            </View>
        </TouchableOpacity>
    );

    /* ================= MESSAGE ITEM ================= */
    const renderItem = ({ item }: { item: Message }) => {
        const isUser = item.sender === "user";

        return (
            <View
                style={[
                    styles.messageContainer,
                    isUser ? styles.userAlign : styles.botAlign,
                ]}
            >
                {!isUser && (
                    <View style={styles.botAvatar}>
                        <Ionicons name="sparkles" size={16} color="#FFF" />
                    </View>
                )}

                <View
                    style={[
                        styles.bubble,
                        isUser ? styles.userBubble : styles.botBubble,
                    ]}
                >
                    {item.text && (
                        <Text
                            style={[
                                styles.messageText,
                                isUser ? styles.userText : styles.botText,
                            ]}
                        >
                            {item.text}
                        </Text>
                    )}

                    {item.products && item.products.length > 0 && (
                        <View style={styles.customProductList}>
                            {item.products.map(renderProductCard)}
                        </View>
                    )}

                    <Text
                        style={[
                            styles.timeText,
                            isUser ? styles.userTime : styles.botTime,
                        ]}
                    >
                        {item.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </Text>
                </View>
            </View>
        );
    };

    /* ================= UI ================= */
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name="chevron-back" size={24} color="#1E293B" />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>AI Assistant</Text>
                        <View style={styles.statusContainer}>
                            <View style={styles.onlineDot} />
                            <Text style={styles.statusText}>Đang trực tuyến</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Chat */}
            <FlatList
                ref={listRef}
                data={messages}
                keyExtractor={(item: Message) => item.id} // Thêm : Message
                renderItem={renderItem}
                contentContainerStyle={styles.chatList}
                showsVerticalScrollIndicator={false}
            />

            {loading && (
                <View style={styles.loadingWrapper}>
                    <ActivityIndicator size="small" color="#4F46E5" />
                    <Text style={styles.loadingText}>AI đang trả lời...</Text>
                </View>
            )}

            {/* Input */}
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <View style={styles.inputArea}>
                    <View style={styles.inputInner}>
                        <TextInput
                            style={styles.textInput}
                            value={input}
                            onChangeText={setInput}
                            placeholder="Hỏi về sản phẩm..."
                            multiline
                            underlineColorAndroid="transparent"
                        />
                        <TouchableOpacity
                            onPress={sendMessage}
                            disabled={!input.trim() || loading}
                            style={[
                                styles.sendBtn,
                                (!input.trim() || loading) && styles.sendBtnDisabled,
                            ]}
                        >
                            <Ionicons name="send" size={18} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        backgroundColor: "#FFF",
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    headerLeft: { flexDirection: "row", alignItems: "center" },
    backBtn: { padding: 4, marginRight: 8 },
    headerTitle: { fontSize: 17, fontWeight: "700", color: "#0F172A" },
    statusContainer: { flexDirection: "row", alignItems: "center", marginTop: 2 },
    onlineDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: "#22C55E",
        marginRight: 5,
    },
    statusText: { fontSize: 12, color: "#64748B" },

    chatList: { padding: 16 },
    messageContainer: {
        flexDirection: "row",
        marginBottom: 20,
        alignItems: "flex-end",
    },
    userAlign: { justifyContent: "flex-end" },
    botAlign: { justifyContent: "flex-start" },
    botAvatar: {
        width: 32,
        height: 32,
        borderRadius: 12,
        backgroundColor: "#4F46E5",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 8,
    },

    bubble: { padding: 12, borderRadius: 20, maxWidth: "88%" },
    userBubble: { backgroundColor: "#4F46E5", borderBottomRightRadius: 4 },
    botBubble: {
        backgroundColor: "#FFFFFF",
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: "#F1F5F9",
    },

    messageText: { fontSize: 15, lineHeight: 22 },
    userText: { color: "#FFFFFF" },
    botText: { color: "#1E293B" },

    customProductList: { marginTop: 10, gap: 10 },
    productCard: {
        flexDirection: "row",
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: 8,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
    },
    productImage: { width: 60, height: 60, borderRadius: 8 },
    productInfo: { flex: 1, marginLeft: 12 },
    productName: { fontSize: 14, fontWeight: "600", color: "#1E293B" },
    productPrice: {
        fontSize: 13,
        fontWeight: "700",
        color: "#EF4444",
        marginTop: 2,
    },

    viewDetailBtn: { flexDirection: "row", alignItems: "center", marginTop: 4 },
    viewDetailText: {
        fontSize: 11,
        color: "#4F46E5",
        fontWeight: "600",
        marginRight: 4,
    },

    timeText: { fontSize: 10, marginTop: 6, alignSelf: "flex-end" },
    userTime: { color: "rgba(255,255,255,0.7)" },
    botTime: { color: "#94A3B8" },

    loadingWrapper: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    loadingText: { fontSize: 13, color: "#94A3B8", marginLeft: 8 },

    inputArea: {
        padding: 12,
        backgroundColor: "#FFF",
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    inputInner: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderRadius: 24,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    textInput: {
        flex: 1,
        fontSize: 15,
        paddingHorizontal: 10,
        maxHeight: 100,

        // 🔥 BỎ VIỀN ĐỎ / CAM KHI FOCUS (WEB)
        ...Platform.select({
            web: {
                outlineWidth: 0,
                // 👇 ÉP KIỂU CHO WEB
                outlineStyle: "none" as any,
                boxShadow: "none" as any,
            },
        }),
    },
    sendBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#4F46E5",
        justifyContent: "center",
        alignItems: "center",
    },
    sendBtnDisabled: { backgroundColor: "#CBD5E1" },
});
