import {
    List,
    Datagrid,
    TextField,
    BooleanField,
    Edit,
    SimpleForm,
    TextInput,
    SelectInput,
    EditButton,
    useNotify,
    useRedirect,
} from "react-admin";

/* ================= LIST ================= */

export const UserList = () => (
    <List perPage={10}>
        <Datagrid rowClick="edit">
            <TextField source="userId" label="ID" />
            <TextField source="firstName" label="First Name" />
            <TextField source="lastName" label="Last Name" />
            <TextField source="email" />
            <TextField source="mobileNumber" label="Phone" />

            {/* role từ backend (VD: USER / ADMIN) */}
            <TextField source="role" label="Role" />

            {/* trạng thái enable */}
            <BooleanField source="enabled" label="Active" />

            <EditButton />
        </Datagrid>
    </List>
);

/* ================= EDIT ================= */

export const UserEdit = () => {
    const notify = useNotify();
    const redirect = useRedirect();

    return (
        <Edit
            mutationOptions={{
                onSuccess: () => {
                    notify("Cập nhật user thành công");
                    redirect("/users");
                },
            }}
        >
            <SimpleForm>
                {/* ===== READ ONLY ===== */}
                <TextInput source="userId" label="ID" disabled />
                <TextInput source="email" disabled />

                {/* ===== UPDATE INFO ===== */}
                <TextInput source="firstName" fullWidth />
                <TextInput source="lastName" fullWidth />
                <TextInput source="mobileNumber" label="Phone" />

                {/* ===== UPDATE ROLE ===== */}
                <SelectInput
                    source="role"
                    label="Role"
                    choices={[
                        { id: "USER", name: "USER" },
                        { id: "ADMIN", name: "ADMIN" },
                    ]}
                />

                {/* ===== ENABLE / DISABLE ===== */}
                <SelectInput
                    source="enabled"
                    label="Status"
                    choices={[
                        { id: true, name: "Active" },
                        { id: false, name: "Disabled" },
                    ]}
                />
            </SimpleForm>
        </Edit>
    );
};
