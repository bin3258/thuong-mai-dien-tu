import { AxiosResponse } from "axios";
import { BASE_URL, publicApi } from "./api";

/* ================= PRODUCT ================= */

export function GET_PRODUCTS(): Promise<AxiosResponse<any>> {
  return publicApi.get("/public/products");
}

export function GET_PRODUCTS_PAGE_PUBLIC(
  page: number = 0,
  size: number = 5
) {
  return publicApi.get(
    `/public/products?pageNumber=${page}&pageSize=${size}`
  );
}

export function GET_PRODUCT_DETAIL_PUBLIC(
  productId: string | number
) {
  return publicApi.get(`/public/products/${productId}`);
}

export function SEARCH_PRODUCTS_PUBLIC(
  keyword: string,
  page: number = 0,
  size: number = 10
) {
  return publicApi.get(
    `/public/products/keyword/${keyword}?pageNumber=${page}&pageSize=${size}`
  );
}

export function GET_PRODUCTS_BY_CATEGORY_PUBLIC(
  categoryId: string | number,
  page: number = 0,
  size: number = 5
) {
  return publicApi.get(
    `/public/categories/${categoryId}/products?pageNumber=${page}&pageSize=${size}`
  );
}

export function GET_RELATED_PRODUCTS_PUBLIC(
  productId: string | number,
  categoryId: string | number,
  size: number = 6
) {
  return publicApi.get(
    `/public/products/${productId}/related?categoryId=${categoryId}&pageSize=${size}`
  );
}

/* ================= CATEGORY ================= */

export function GET_CATEGORIES_PUBLIC(
  page: number = 0,
  size: number = 10
) {
  return publicApi.get(
    `/public/categories?pageNumber=${page}&pageSize=${size}`
  );
}

export function GET_CATEGORY_BY_ID_PUBLIC(
  categoryId: string | number
) {
  return publicApi.get(`/public/categories/${categoryId}`);
}

/* ================= IMAGE ================= */

export function GET_PRODUCT_IMAGE(fileName: string): string {
  return `${BASE_URL}/api/public/products/image/${fileName}`;
}
/* ================= HOME PRODUCT ================= */

/**
 * 🔥 LẤY SẢN PHẨM MỚI (NEW PRODUCTS)
 * GET /api/public/products/new?pageSize=5
 */
export function GET_NEW_PRODUCTS_PUBLIC(
  size: number = 5
) {
  return publicApi.get(
    `/public/products/new?pageSize=${size}`
  );
}

/**
 * 🔥 LẤY SẢN PHẨM KHUYẾN MÃI (DISCOUNT PRODUCTS)
 * GET /api/public/products/discount?pageSize=5
 */
export function GET_DISCOUNT_PRODUCTS_PUBLIC(
  size: number = 5
) {
  return publicApi.get(
    `/public/products/discount?pageSize=${size}`
  );
}
/* ================= ADVANCED SEARCH ================= */
/**
 * 🔎 SEARCH PRODUCT ADVANCED
 * keyword + category + minPrice + maxPrice
 *
 * GET /api/public/products/search
 */
export function SEARCH_PRODUCTS_ADVANCED_PUBLIC(
  params: {
    keyword?: string;
    categoryId?: number | null;
    minPrice?: number | null;
    maxPrice?: number | null;
    page?: number;
    size?: number;
  }
) {
  const {
    keyword = "",
    categoryId,
    minPrice,
    maxPrice,
    page = 0,
    size = 100,
  } = params;

  return publicApi.get("/public/products/search", {
    params: {
      keyword,
      categoryId,
      minPrice,
      maxPrice,
      pageNumber: page,
      pageSize: size,
    },
  });
}
