import React from "react";
import {
    List,
    Datagrid,
    TextField,
    NumberField,
    DateField,
    Show,
    SimpleShowLayout,
    ArrayField,
    TopToolbar,
    ListButton,
    ShowButton,
    FunctionField,
    useRecordContext,
    useNotify,
    useRefresh,
    useDataProvider,
} from "react-admin";
import {
    Button,
    Stack,
    Box,
    Typography,
    Divider,
    Grid,
} from "@mui/material";

/* ===================== FIELD ROW ===================== */
const FieldRow = ({ label, children }: any) => (
    <Box
        sx={{
            display: "flex",
            justifyContent: "space-between",
            py: 1,
            borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
    >
        <Typography sx={{ color: "text.secondary" }}>
            {label}
        </Typography>

        <Box sx={{ fontWeight: 500 }}>
            {children}
        </Box>
    </Box>
);

/* ===================== STATUS MAP ===================== */
const mapOrderStatus = (status?: string) => {
    switch (status) {
        case "CREATED":
            return "Chờ xác nhận";
        case "ACCEPTED":
            return "Đã xác nhận";
        case "SHIPPED":
            return "Đang giao";
        case "DONE":
            return "Hoàn thành";
        default:
            return status;
    }
};

const mapPaymentStatus = (status?: string) => {
    switch (status) {
        case "PENDING":
            return "Chưa thanh toán";
        case "PAID":
            return "Đã thanh toán";
        default:
            return status;
    }
};

const getStatusColor = (status?: string) => {
    switch (status) {
        case "CREATED":
            return "#ffff";
        case "ACCEPTED":
            return "#ffff";
        case "SHIPPED":
            return "#ffff";
        case "DONE":
            return "#ffff";
        default:
            return "inherit";
    }
};

/* ===================== ACTION BUTTONS ===================== */
const OrderStatusActions = () => {
    const record = useRecordContext<any>();
    const notify = useNotify();
    const refresh = useRefresh();
    const dataProvider = useDataProvider();

    if (!record) return null;

    const updateStatus = async (orderStatus: string) => {
        try {
            await dataProvider.update("orders", {
                id: record.orderId,
                data: { orderStatus },
                previousData: record,
            });

            notify("Cập nhật trạng thái thành công", { type: "success" });
            refresh();
        } catch (error: any) {
            notify(error?.message || "Cập nhật thất bại", { type: "error" });
        }
    };

    return (
        <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
            <Button
                variant="contained"
                disabled={record.orderStatus !== "CREATED"}
                onClick={() => updateStatus("ACCEPTED")}
            >
                XÁC NHẬN
            </Button>

            <Button
                variant="contained"
                color="warning"
                disabled={record.orderStatus !== "ACCEPTED"}
                onClick={() => updateStatus("SHIPPED")}
            >
                GIAO HÀNG
            </Button>

            <Button
                variant="contained"
                color="success"
                disabled={record.orderStatus !== "SHIPPED"}
                onClick={() => updateStatus("DONE")}
            >
                HOÀN THÀNH
            </Button>
        </Stack>
    );
};

/* ===================== LIST ===================== */
export const AdminOrderList = () => (
    <List perPage={10} sort={{ field: "orderId", order: "DESC" }}>
        <Datagrid rowClick="show">
            <TextField source="orderId" label="Mã đơn" />
            <TextField source="userEmail" label="Email" />
            <DateField source="orderDate" label="Ngày đặt" />

            <FunctionField
                label="Trạng thái"
                render={(record: any) => (
                    <Typography sx={{ color: getStatusColor(record.orderStatus), fontWeight: 600 }}>
                        {mapOrderStatus(record.orderStatus)}
                    </Typography>
                )}
            />

            <NumberField
                source="totalAmount"
                label="Tổng tiền"
                options={{ style: "currency", currency: "VND" }}
            />

            <ShowButton />
        </Datagrid>
    </List>
);

/* ===================== SHOW ===================== */
export const AdminOrderShow = () => (
    <Show
        actions={
            <TopToolbar>
                <ListButton label="Quay lại" />
            </TopToolbar>
        }
    >
        <SimpleShowLayout>

            {/* ===== THÔNG TIN ĐƠN HÀNG ===== */}
            <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Thông tin đơn hàng
                </Typography>

                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <FieldRow label="Mã đơn hàng">
                            <TextField source="orderId" />
                        </FieldRow>

                        <FieldRow label="Email">
                            <TextField source="userEmail" />
                        </FieldRow>

                        <FieldRow label="Ngày đặt">
                            <DateField source="orderDate" />
                        </FieldRow>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <FieldRow label="Trạng thái đơn">
                            <FunctionField
                                render={(record: any) => (
                                    <Typography sx={{
                                        color: getStatusColor(record.orderStatus),
                                        fontWeight: 600
                                    }}>
                                        {mapOrderStatus(record.orderStatus)}
                                    </Typography>
                                )}
                            />
                        </FieldRow>

                        <FieldRow label="Trạng thái thanh toán">
                            <FunctionField
                                render={(record: any) =>
                                    mapPaymentStatus(record.paymentStatus)
                                }
                            />
                        </FieldRow>
                    </Grid>
                </Grid>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* ===== THÔNG TIN GIAO HÀNG ===== */}
            <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Thông tin giao hàng
                </Typography>

                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <FieldRow label="Người nhận">
                            <TextField source="receiverName" />
                        </FieldRow>

                        <FieldRow label="Số điện thoại">
                            <TextField source="receiverPhone" />
                        </FieldRow>

                        <FieldRow label="Đường">
                            <TextField source="shippingStreet" />
                        </FieldRow>

                        <FieldRow label="Phường/Xã">
                            <TextField source="shippingWard" />
                        </FieldRow>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <FieldRow label="Quận/Huyện">
                            <TextField source="shippingDistrict" />
                        </FieldRow>

                        <FieldRow label="Thành phố">
                            <TextField source="shippingCity" />
                        </FieldRow>

                        <FieldRow label="Quốc gia">
                            <TextField source="shippingCountry" />
                        </FieldRow>

                        <FieldRow label="Mã bưu điện">
                            <TextField source="shippingPincode" />
                        </FieldRow>

                        <FieldRow label="Khoảng cách (km)">
                            <NumberField source="distanceKm" />
                        </FieldRow>
                    </Grid>
                </Grid>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* ===== CHI TIẾT THANH TOÁN ===== */}
            <Box sx={{ maxWidth: 420 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Chi tiết thanh toán
                </Typography>

                <Stack spacing={1.5}>
                    <FunctionField
                        label="Tiền hàng"
                        render={(record: any) =>
                            new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                            }).format(
                                (record.totalAmount || 0) -
                                (record.shippingFee || 0)
                            )
                        }
                    />

                    <NumberField
                        source="shippingFee"
                        label="Phí vận chuyển"
                        options={{ style: "currency", currency: "VND" }}
                    />

                    <NumberField
                        source="totalAmount"
                        label="TỔNG THANH TOÁN"
                        options={{ style: "currency", currency: "VND" }}
                        sx={{
                            "& span": {
                                fontSize: "1.4rem",
                                fontWeight: "bold",
                            },
                        }}
                    />
                </Stack>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* ===== DANH SÁCH SẢN PHẨM ===== */}
            <ArrayField source="items" label="Danh sách sản phẩm">
                <Datagrid bulkActionButtons={false}>
                    <TextField source="productName" label="Sản phẩm" />
                    <NumberField source="quantity" label="Số lượng" />
                    <NumberField
                        source="price"
                        label="Đơn giá"
                        options={{ style: "currency", currency: "VND" }}
                    />
                </Datagrid>
            </ArrayField>

            <OrderStatusActions />

        </SimpleShowLayout>
    </Show>
);