import axios from "axios";
import { DataProvider, GetListParams, GetOneParams, CreateParams, UpdateParams, DeleteParams } from "react-admin";

const API_URL = "http://localhost:8080/api";
const ADMIN_TOKEN_KEY = "admin-jwt-token";

const idFieldMapping: Record<string, string> = {
  users: "userId",
  products: "productId",
  categories: "categoryId",
  orders: "orderId",
  carts: "cartId",
  reviews: "reviewId",
};

const httpClient = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

httpClient.interceptors.request.use((config) => {
  let token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    if (token.startsWith('"')) token = token.slice(1, -1);
    config.headers.Authorization = token.startsWith("Bearer") ? token : `Bearer ${token}`;
  }
  return config;
});

export const dataProvider: DataProvider = {
  async getList(resource: string, params: GetListParams) {
    const idField = idFieldMapping[resource] ?? "id";
    const { page, perPage } = params.pagination ?? { page: 1, perPage: 10 };
    if (resource === "reviews") {
      const res = await httpClient.get("/reviews/admin");

      const data = res.data.map((item: any) => ({
        ...item,
        id: item.reviewId,
      }));

      return { data, total: data.length };
    }
    // Luồng URL chuẩn theo Swagger của bạn
    const url = (resource === "users") ? "/users"
      : (resource === "orders" || resource === "carts") ? `/admin/${resource}`
        : `/public/${resource}`;

    const res = await httpClient.get(url, {
      params: {
        pageNumber: page - 1,
        pageSize: perPage,
        sortBy: params.sort?.field === "id" ? idField : (params.sort?.field ?? idField),
        sortOrder: params.sort?.order ?? "ASC",
      },
    });

    const rawData = res.data.content || res.data;
    const data = Array.isArray(rawData) ? rawData.map((item: any) => ({ ...item, id: item[idField] })) : [];
    return { data, total: res.data.totalElements ?? data.length };
  },

  async getOne(resource: string, params: GetOneParams) {
    const idField = idFieldMapping[resource] ?? "id";
    if (resource === "reviews") {
      const res = await httpClient.get(`/reviews/admin/${params.id}`);
      return { data: { ...res.data, id: res.data.reviewId } };
    }
    const url = (resource === "users") ? `/users/${params.id}`
      : (resource === "orders" || resource === "carts") ? `/admin/${resource}/${params.id}`
        : `/public/${resource}/${params.id}`;

    const res = await httpClient.get(url);
    return { data: { ...res.data, id: res.data[idField] } };
  },

  async create(resource: string, params: CreateParams) {
    const idField = idFieldMapping[resource] ?? "id";
    let url = `/admin/${resource}`;
    let payload = { ...params.data }; // Tạo bản sao dữ liệu để xử lý

    if (resource === "products") {
      const catId = params.data.categoryId;
      if (!catId) throw new Error("Vui lòng chọn Category!");

      // Tạo URL đúng chuẩn Backend
      url = `/admin/categories/${catId}/products`;

      // 🔥 QUAN TRỌNG: Xóa categoryId khỏi payload body 
      // để tránh gây lỗi 400 khi mapping vào Entity Product ở Java
      delete payload.categoryId;
    }

    // Gửi payload đã được làm sạch
    const res = await httpClient.post(url, payload);
    return { data: { ...res.data, id: res.data[idField] } };
  },

  async update(resource: string, params: UpdateParams) {
    const idField = idFieldMapping[resource] ?? "id";
    if (resource === "reviews") {
      const res = await httpClient.put(
        `/reviews/admin/${params.id}`,
        { adminReply: params.data.adminReply }
      );

      return { data: { ...res.data, id: res.data.reviewId } };
    }
    // FIX LỖI 400 CHO ORDER: Phải gửi JSON Body {"status": "..."} theo AdminOrderController.java
    if (resource === "orders") {
      const statusValue = params.data.status || params.data.orderStatus;

      const res = await httpClient.put(`/admin/orders/${params.id}/status`, {
        status: statusValue // Backend lấy từ body.get("status")
      });

      return { data: { ...res.data, id: params.id } };
    }

    // Fix lỗi biên dịch TypeScript cho các resource khác
    const targetUrl = (resource === "users") ? `/users/${params.id}` : `/admin/${resource}/${params.id}`;
    const res = await httpClient.put(targetUrl, params.data);
    return { data: { ...res.data, id: res.data[idField] || params.id } };
  },

  async delete(resource: string, params: DeleteParams) {
    const url = (resource === "users") ? `/users/${params.id}` : `/admin/${resource}/${params.id}`;
    await httpClient.delete(url);
    return { data: params.previousData };
  },

  getMany: async (resource, params) => {
    const { data } = await dataProvider.getList(resource, {
      pagination: { page: 1, perPage: 100 }, sort: { field: "id", order: "ASC" }, filter: {}
    });
    return { data: data.filter(item => params.ids.includes(item.id)) };
  },

  deleteMany: (resource, params) =>
    Promise.all(params.ids.map(id => dataProvider.delete(resource, { id }))).then(() => ({ data: params.ids })),

  updateMany: () => Promise.reject({ message: "Not implemented" }),
  getManyReference: async (resource, params) => dataProvider.getList(resource, params),
};