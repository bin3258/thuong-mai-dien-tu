import {
    List,
    Datagrid,
    TextField,
    NumberField,
    Show,
    SimpleShowLayout,
    ArrayField,
    ShowButton,
    TopToolbar,
    ListButton,
    DeleteButton,
} from "react-admin";

/* =======================
   SHOW ACTIONS (TOP BAR)
   ======================= */

const CartShowActions = () => (
    <TopToolbar>
        <ListButton label="Quay lại danh sách" />
        <DeleteButton
            label="Xóa cart"
            mutationMode="pessimistic"
            redirect="list"
            confirmTitle="Xóa cart"
            confirmContent="Bạn có chắc chắn muốn xóa cart này? Hành động này không thể hoàn tác."
        />
    </TopToolbar>
);

/* =======================
   ADMIN CART LIST
   ======================= */

export const AdminCartList = () => (
    <List perPage={10}>
        <Datagrid rowClick="show">
            <TextField source="cartId" label="Cart ID" />
            <TextField source="userEmail" label="User Email" />
            <NumberField source="totalItems" label="Items" />
            <NumberField
                source="totalPrice"
                label="Total Price"
                options={{ style: "currency", currency: "VND" }}
            />
            <ShowButton />
        </Datagrid>
    </List>
);

/* =======================
   ADMIN CART SHOW
   ======================= */

export const AdminCartShow = () => (
    <Show actions={<CartShowActions />}>
        <SimpleShowLayout>
            <TextField source="cartId" label="Cart ID" />
            <TextField source="userEmail" label="User Email" />
            <NumberField source="totalItems" label="Total Items" />
            <NumberField
                source="totalPrice"
                label="Total Price"
                options={{ style: "currency", currency: "VND" }}
            />

            <ArrayField source="items" label="Products in Cart">
                <Datagrid bulkActionButtons={false}>
                    <TextField source="productId" label="Product ID" />
                    <TextField source="productName" label="Product Name" />
                    <TextField source="category" label="Category" />
                    <NumberField source="quantity" label="Qty" />
                    <NumberField
                        source="price"
                        label="Price"
                        options={{ style: "currency", currency: "VND" }}
                    />
                    <NumberField source="discount" label="Discount (%)" />
                </Datagrid>
            </ArrayField>
        </SimpleShowLayout>
    </Show>
);
