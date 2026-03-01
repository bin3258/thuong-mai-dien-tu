import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const PRIMARY = "#2563eb";
const MUTED = "#6b7280";

export default function TrackingDetailScreen() {
  return (
    <View style={styles.root}>
      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Theo dõi đơn hàng</Text>

        <View style={styles.headerRight}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#6b7280" />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ===== INFO ===== */}
        <View style={styles.card}>
          <InfoRow label="Status" value="Delivered" />
          <InfoRow label="Shipper" value="Tiki (from TP Hồ Chí Minh)" />
        </View>

        {/* ===== TIMELINE ===== */}
        <View style={styles.card}>
          <TimelineItem
            active
            title="Delivered"
            desc="19:27, 21/05/2021"
          />

          <TimelineItem
            title="Shipping"
            desc="Giaohangnhanh is shipping"
            time="12:30, 21/05/2021"
          />

          <TimelineItem
            title="Shipping"
            desc="Out of storage"
            time="11:18, 21/05/2021"
          />

          <TimelineItem
            title="Processing"
            desc="Packaging"
            time="10:51, 21/05/2021"
          />

          <TimelineItem
            title="Processing"
            desc="Order received"
            time="10:37, 21/05/2021"
          />

          <TimelineItem
            title="Processing"
            desc="Wait for seller's confirmation"
            time="10:35, 21/05/2021"
          />

          <TimelineItem
            title="Wait for payment"
            desc="19:27, 21/05/2021"
            isLast
          />
        </View>
      </ScrollView>
    </View>
  );
}

/* ================= COMPONENTS ================= */

function InfoRow({ label, value }: any) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function TimelineItem({
  title,
  desc,
  time,
  active,
  isLast,
}: any) {
  return (
    <View style={styles.timelineRow}>
      {/* DOT + LINE */}
      <View style={styles.timelineLeft}>
        <View
          style={[
            styles.dot,
            active && styles.dotActive,
          ]}
        />
        {!isLast && <View style={styles.line} />}
      </View>

      {/* CONTENT */}
      <View style={styles.timelineContent}>
        <Text style={[styles.timelineTitle, active && styles.activeText]}>
          {title}
        </Text>
        {desc && <Text style={styles.timelineDesc}>{desc}</Text>}
        {time && <Text style={styles.timelineTime}>{time}</Text>}
      </View>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  headerRight: { width: 22, alignItems: "flex-end" },

  content: { padding: 16 },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: { fontSize: 13, color: MUTED },
  infoValue: { fontSize: 13, fontWeight: "600", color: "#111827" },

  /* ===== TIMELINE ===== */
  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  timelineLeft: {
    width: 24,
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#d1d5db",
    zIndex: 2,
  },
  dotActive: {
    backgroundColor: PRIMARY,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: "#e5e7eb",
    marginTop: 2,
  },

  timelineContent: {
    flex: 1,
    paddingBottom: 14,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  activeText: {
    color: PRIMARY,
  },
  timelineDesc: {
    fontSize: 12,
    color: MUTED,
    marginTop: 2,
  },
  timelineTime: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 2,
  },
});
