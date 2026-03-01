import {
    List,
    Datagrid,
    TextField,
    NumberField,
    Create,
    Edit,
    SimpleForm,
    TextInput,
    NumberInput,
    ReferenceInput,
    SelectInput,
    DeleteButton,
    EditButton,
    useRecordContext,
    useNotify,
    useRedirect
} from "react-admin";
/* ================= CONFIG ================= */

const API_URL = "http://localhost:8080/api";

/* ================= IMAGE FIELD ================= */
/* 🔥 Click ảnh → update-image, KHÔNG trigger rowClick */

const ProductImageField = ({ source }: { source: string }) => {
    const record = useRecordContext();

    if (!record || !record[source]) {
        return <span>No Image</span>;
    }

    return (
        <img
            src={`${API_URL}/public/products/image/${record[source]}`}
            alt="product"
            style={{
                width: 90,
                height: "auto",
                cursor: "pointer",
                borderRadius: 6,
            }}
            onClick={(e) => {
                e.stopPropagation(); // 🔥 chặn rowClick
                window.location.hash = `#/products/${record.productId}/update-image`;
            }}
            onError={(e) => {
                (e.target as HTMLImageElement).src =
                    "https://via.placeholder.com/100x80?text=No+Image";
            }}
        />
    );
};

/* ================= LIST ================= */

export const ProductList = () => (
    <List perPage={10}>
        <Datagrid rowClick="edit">
            <TextField source="productId" label="ID" />
            <TextField source="productName" label="Product Name" />

            {/* 🔥 Category lấy trực tiếp từ DTO */}
            <TextField
                source="categoryName"
                label="Category"
                sortable={false}
            />

            <ProductImageField source="image" />

            <TextField source="description" />
            <NumberField source="quantity" />
            <NumberField source="price" />
            <NumberField source="discount" />
            <NumberField source="specialPrice" />

            <EditButton />
            <DeleteButton />
        </Datagrid>
    </List>
);

/* ================= CREATE ================= */


export const ProductCreate = () => {
    const notify = useNotify();
    const redirect = useRedirect();

    return (
        <Create
            mutationOptions={{
                onSuccess: (data) => {
                    notify("Tạo sản phẩm thành công, hãy upload ảnh");
                    redirect(`/products/${data.id}/update-image`);
                },
            }}
        >
            <SimpleForm>
                <TextInput source="productName" fullWidth />
                <TextInput source="description" multiline fullWidth />

                <NumberInput source="quantity" />
                <NumberInput source="price" />
                <NumberInput source="discount" />

                <ReferenceInput
                    source="categoryId"
                    reference="categories"
                    label="Category"
                >
                    <SelectInput optionText="categoryName" />
                </ReferenceInput>
            </SimpleForm>
        </Create>
    );
};
/* ================= EDIT ================= */

export const ProductEdit = () => (
    <Edit>
        <SimpleForm>
            <TextInput source="productId" label="ID" disabled />
            <TextInput source="productName" fullWidth />
            <TextInput
                source="description"
                multiline
                fullWidth
            />

            {/* chỉ xem image name */}
            <TextInput source="image" disabled />

            {/* 🔥 SỬA CATEGORY (QUAN TRỌNG) */}
            <ReferenceInput
                source="categoryId"
                reference="categories"
                label="Category"
            >
                <SelectInput optionText="categoryName" />
            </ReferenceInput>

            <NumberInput source="quantity" />
            <NumberInput source="price" />
            <NumberInput source="discount" />
            <NumberInput source="specialPrice" disabled />
        </SimpleForm>
    </Edit>
);
