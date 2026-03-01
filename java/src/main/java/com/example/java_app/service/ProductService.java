package com.example.java_app.service;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;

import org.springframework.web.multipart.MultipartFile;

import com.example.java_app.entity.Product;
import com.example.java_app.payloads.ProductDTO;
import com.example.java_app.payloads.ProductResponse;

public interface ProductService {

        ProductDTO addProduct(Long categoryId, Product product);

        ProductResponse getAllProducts(
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder);

        ProductResponse searchByCategory(
                        Long categoryId,
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder);

        ProductDTO updateProduct(Long productId, Product product);

        ProductDTO updateProductImage(Long productId, MultipartFile image)
                        throws IOException;

        InputStream getProductImage(String fileName)
                        throws FileNotFoundException;

        ProductResponse searchProductByKeyword(
                        String keyword,
                        Long categoryId,
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder);

        String deleteProduct(Long productId);

        ProductDTO getProductById(Long productId);

        ProductResponse getRelatedProducts(
                        Long productId,
                        Long categoryId,
                        Integer pageSize);

        ProductResponse getNewProducts(Integer pageSize);

        ProductResponse getDiscountProducts(Integer pageSize);

ProductResponse searchProductsAdvanced(
        String keyword,
        Long categoryId,
        Double minPrice,
        Double maxPrice,
        Integer pageNumber,
        Integer pageSize,
        String sortBy,
        String sortOrder
);

}
