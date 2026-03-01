import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useNotify, useRedirect } from "react-admin";
import axios from "axios";
import "../css/ProductImageUpdate.css";

const API_URL = "http://localhost:8080/api";
const ADMIN_TOKEN_KEY = "admin-jwt-token";

const ProductImageUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const notify = useNotify();
  const redirect = useRedirect();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleUpload = async () => {
    if (!file) {
      notify("Vui lòng chọn ảnh", { type: "warning" });
      return;
    }

    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      notify("Bạn chưa đăng nhập admin", { type: "error" });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      await axios.put(
        `${API_URL}/admin/products/${id}/image`,
        formData,
        {
          headers: {
            Authorization: token.startsWith("Bearer")
              ? token
              : `Bearer ${token}`,
            // ⚠️ KHÔNG set Content-Type, axios tự set boundary
          },
        }
      );

      notify("Cập nhật ảnh thành công", { type: "success" });
      redirect("/products");
    } catch (err) {
      console.error(err);
      notify("Lỗi cập nhật ảnh", { type: "error" });
    }
  };

  return (
    <div className="container">
      <h2>Cập nhật hình ảnh cho sản phẩm {id}</h2>

      <div className="image-preview">
        {preview ? (
          <img src={preview} alt="preview" className="preview-img" />
        ) : (
          <p>Chưa chọn ảnh</p>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="file-input"
      />

      <button onClick={handleUpload} className="upload-button">
        Cập nhật
      </button>
    </div>
  );
};

export default ProductImageUpdate;
