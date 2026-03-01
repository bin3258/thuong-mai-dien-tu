import {
    List,
    Datagrid,
    TextField,
    BooleanField,
    DateField,
    Show,
    Edit,
    SimpleForm,
    TextInput,
    ShowButton,
    EditButton,
    TopToolbar,
    ListButton,
    FunctionField,
} from "react-admin";

import {
    Box,
    Grid,
    Typography,
    Card,
    CardContent,
    Divider,
    Dialog,
    DialogContent,
    Chip,
} from "@mui/material";

import { useState } from "react";

/* =======================
   SHOW ACTIONS
======================= */

const ReviewShowActions = () => (
    <TopToolbar>
        <ListButton label="Quay lại danh sách" />
        <EditButton label="Reply / Chỉnh sửa phản hồi" />
    </TopToolbar>
);

/* =======================
   ADMIN REVIEW LIST
======================= */

export const AdminReviewList = () => (
    <List perPage={10}>
        <Datagrid rowClick="show">
            <TextField source="reviewId" label="Review ID" />
            <TextField source="productName" label="Product" />
            <TextField source="userEmail" label="User Email" />
            <TextField source="rating" label="Rating ⭐" />
            <BooleanField source="verified" label="Verified" />
            <DateField source="createdAt" label="Created At" showTime />
            <ShowButton />
        </Datagrid>
    </List>
);

/* =======================
   ADMIN REVIEW SHOW
======================= */

export const AdminReviewShow = () => {
    const [openImage, setOpenImage] = useState<string | null>(null);

    return (
        <Show actions={<ReviewShowActions />}>
            <Box sx={{ p: 3, maxWidth: 1100, margin: "auto" }}>

                {/* ===== REVIEW INFORMATION ===== */}
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Review Information
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Grid container spacing={3}>

                            <Grid size={6}>
                                <Typography variant="caption" color="gray">
                                    Review ID
                                </Typography>
                                <TextField source="reviewId" />
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="gray">
                                    Product
                                </Typography>
                                <TextField source="productName" />
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="gray">
                                    User Name
                                </Typography>
                                <TextField source="userName" />
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="gray">
                                    User Email
                                </Typography>
                                <TextField source="userEmail" />
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="gray">
                                    Rating
                                </Typography>
                                <FunctionField
                                    render={(record: any) => (
                                        <Chip
                                            label={`⭐ ${record.rating}`}
                                            color="warning"
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="gray">
                                    Verified Purchase
                                </Typography>
                                <FunctionField
                                    render={(record: any) =>
                                        record.verified ? (
                                            <Chip label="Verified" color="success" />
                                        ) : (
                                            <Chip label="Not Verified" color="error" />
                                        )
                                    }
                                />
                            </Grid>

                            <Grid size={12}>
                                <Typography variant="caption" color="gray">
                                    Created At
                                </Typography>
                                <DateField source="createdAt" showTime />
                            </Grid>

                        </Grid>
                    </CardContent>
                </Card>

                {/* ===== REVIEW CONTENT ===== */}
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Review Content
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <TextField source="content" />
                    </CardContent>
                </Card>

                {/* ===== REVIEW IMAGES ===== */}
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Review Images
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <FunctionField
                            render={(record: any) => (
                                <Box
                                    sx={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: 2,
                                    }}
                                >
                                    {record.imageUrls?.map((url: string, index: number) => (
                                        <Box
                                            key={index}
                                            sx={{
                                                borderRadius: 2,
                                                overflow: "hidden",
                                                boxShadow: 3,
                                                cursor: "pointer",
                                                transition: "0.3s",
                                                "&:hover": {
                                                    transform: "scale(1.05)",
                                                },
                                            }}
                                            onClick={() =>
                                                setOpenImage(`http://localhost:8080${url}`)
                                            }
                                        >
                                            <img
                                                src={`http://localhost:8080${url}`}
                                                alt="review"
                                                style={{
                                                    width: 160,
                                                    height: 160,
                                                    objectFit: "cover",
                                                    display: "block",
                                                }}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* ===== ADMIN REPLY ===== */}
                <Card>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Admin Reply
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Box
                            sx={{
                                backgroundColor: "#1f1f1f",
                                p: 2,
                                borderRadius: 2,
                                mb: 2,
                            }}
                        >
                            <TextField source="adminReply" />
                        </Box>

                        <Typography variant="caption" color="gray" display="block">
                            Replied At
                        </Typography>

                        <DateField source="repliedAt" showTime />
                    </CardContent>
                </Card>

                {/* ===== IMAGE MODAL ===== */}
                <Dialog
                    open={!!openImage}
                    onClose={() => setOpenImage(null)}
                    fullScreen
                >
                    <Box
                        sx={{
                            backgroundColor: "rgba(0,0,0,0.95)",
                            height: "100vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                            cursor: "zoom-out"
                        }}
                        onClick={() => setOpenImage(null)}
                    >
                        <img
                            src={openImage || ""}
                            alt="preview"
                            style={{
                                maxWidth: "95%",
                                maxHeight: "95%",
                                objectFit: "contain",
                                transition: "0.3s",
                            }}
                        />
                    </Box>
                </Dialog>

            </Box>
        </Show>
    );
};

/* =======================
   ADMIN REVIEW EDIT
======================= */

export const AdminReviewEdit = () => (
    <Edit redirect="show">
        <SimpleForm>
            <TextInput
                source="adminReply"
                label="Admin Reply"
                multiline
                fullWidth
                minRows={4}
            />
        </SimpleForm>
    </Edit>
);