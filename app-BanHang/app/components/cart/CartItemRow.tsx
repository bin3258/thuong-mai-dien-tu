import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { FlatList } from "react-native";
type Props = {
  item: {
    id: string | number;
    name: string;
    img: any;
    price: number;
    qty: number;
  };
  index: number;
  isLast: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
};

const CartItemRow = React.memo(function CartItemRow(props: Props) {
  const { item, isLast, onIncrease, onDecrease, onRemove } = props;

  const formatPrice = (v: number) =>
    v.toLocaleString("vi-VN") + " đ";

  return (
    <View style={[styles.row, !isLast && styles.borderBottom]}>
      {/* Hình ảnh sản phẩm */}
      <Image 
        source={typeof item.img === 'string' ? { uri: item.img } : item.img} 
        style={styles.image} 
      />

      {/* Thông tin sản phẩm */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>

        {/* Cụm tăng giảm số lượng */}
        <View style={styles.qtyRow}>
          <TouchableOpacity 
            style={styles.qtyBtn} 
            onPress={item.qty > 1 ? onDecrease : onRemove} // Nếu qty = 1 thì bấm trừ sẽ hiện Modal xóa
            activeOpacity={0.7}
          >
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>

          <Text style={styles.qtyValue}>{item.qty}</Text>

          <TouchableOpacity 
            style={styles.qtyBtn} 
            onPress={onIncrease}
            activeOpacity={0.7}
          >
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Nút xóa sản phẩm */}
      <TouchableOpacity 
        style={styles.trashBtn} 
        onPress={onRemove} // Gọi trực tiếp onRemove để mở Modal ở file cha
        activeOpacity={0.6}
      >
        <Ionicons name="trash-outline" size={20} color="#ef4444" />
      </TouchableOpacity>
    </View>
  );
});

export default CartItemRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  image: {
    width: 65,
    height: 65,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#f1f5f9',
  },
  info: { 
    flex: 1,
    justifyContent: 'center'
  },
  name: { 
    fontSize: 14, 
    fontWeight: "600", 
    color: "#1e293b",
    marginBottom: 2 
  },
  price: { 
    fontSize: 14, 
    fontWeight: "700", 
    color: "#ef4444" 
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: '#f8fafc'
  },
  qtyBtnText: { 
    fontSize: 16, 
    fontWeight: "600",
    color: "#334155"
  },
  qtyValue: {
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: "700",
    color: "#1e293b",
  },
  trashBtn: { 
    padding: 8,
    marginLeft: 8
  },
});