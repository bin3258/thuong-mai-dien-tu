import {
  Admin,
  Resource,
  CustomRoutes,
} from "react-admin";
import { Route } from "react-router-dom";

import CategoryIcon from "@mui/icons-material/Category";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import PeopleIcon from "@mui/icons-material/People";

import { Layout } from "./Layout";
import { Dashboard } from "./Dashboard";
import { dataProvider } from "./dataProvider";
import { authProvider } from "./authProvider";

import {
  CategoryList,
  CategoryCreate,
  CategoryEdit,
} from "./components/Category";

import {
  ProductList,
  ProductCreate,
  ProductEdit,
} from "./components/Product";

import {
  UserList,
  UserEdit,
} from "./components/User";

import ProductImageUpdate from "./components/ProductImageUpdate";
import { AdminCartList, AdminCartShow } from "./components/Cart";
import { AdminOrderList, AdminOrderShow } from "./components/Orders";
import { AdminReviewEdit, AdminReviewList, AdminReviewShow } from "./components/AdminReview";

export const App = () => (
  <Admin
    dataProvider={dataProvider}
    authProvider={authProvider}
    requireAuth
    layout={Layout}
    dashboard={Dashboard}
  >
    {/* ================= CUSTOM ROUTES ================= */}
    <CustomRoutes>
      <Route
        path="/products/:id/update-image"
        element={<ProductImageUpdate />}
      />
    </CustomRoutes>

    {/* ================= CATEGORY ================= */}
    <Resource
      name="categories"
      list={CategoryList}
      create={CategoryCreate}
      edit={CategoryEdit}
      icon={CategoryIcon}
    />

    {/* ================= PRODUCT ================= */}
    <Resource
      name="products"
      list={ProductList}
      create={ProductCreate}
      edit={ProductEdit}
      icon={Inventory2Icon}
    />

  
    {/* ================= CART ================= */}
    <Resource
      name="carts"
      list={AdminCartList}
      show={AdminCartShow}
    />

    {/* ================= ORDER ================= */}
    <Resource
      name="orders"
      list={AdminOrderList}
      show={AdminOrderShow}
    />

    {/* ================= REVIEW ================= */}
    <Resource
      name="reviews"
      list={AdminReviewList}
      show={AdminReviewShow}
      edit={AdminReviewEdit}
    />


      {/* ================= USER (ADMIN) ================= */}
    <Resource
      name="users"
      list={UserList}
      edit={UserEdit}
      icon={PeopleIcon}
    />

  </Admin>
);
