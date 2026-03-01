import { BASE_URL, privateApi, publicApi } from "./api";

/* ================= GET REVIEWS BY PRODUCT ================= */
export const getReviewsByProduct = async (productId: number) => {
  const response = await publicApi.get(
    `/reviews/product/${productId}`
  );
  return response.data;
};


export const GET_REVIEW_IMAGE = (fileName: string) => {
  return `${BASE_URL}/api/reviews/image/${fileName}`;
};


/* ================= CREATE REVIEW (USER) ================= */
export const createReview = async (
  productId: number,
  rating: number,
  content: string,
  imageUrls: string[] = []
) => {
  const response = await privateApi.post(
    `/reviews?productId=${productId}&rating=${rating}&content=${encodeURIComponent(content)}`,
    imageUrls
  );

  return response.data;
};

/* ================= UPDATE REVIEW (USER) ================= */
/* ================= UPDATE REVIEW (USER) ================= */
export const updateReview = async (
  reviewId: number,
  content: string,
  rating: number
) => {
  const response = await privateApi.put(
    `/reviews/${reviewId}`,
    {
      content,
      rating,
    }
  );

  return response.data;
};

export const uploadReviewImages = async (
  reviewId: number,
  images: string[]
) => {
  const formData = new FormData();

  images.forEach((uri, index) => {
    formData.append("files", {
      uri,
      name: `image_${index}.jpg`,
      type: "image/jpeg",
    } as any);
  });

  const res = await privateApi.post(
    `/reviews/${reviewId}/images`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res.data;
};