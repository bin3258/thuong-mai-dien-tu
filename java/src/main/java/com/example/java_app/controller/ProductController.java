package com.example.java_app.controller;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;

import com.example.java_app.config.AppConstants;
import com.example.java_app.entity.Product;
import com.example.java_app.payloads.ProductDTO;
import com.example.java_app.payloads.ProductResponse;
import com.example.java_app.service.ProductService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
@CrossOrigin(origins = "*")
public class ProductController {

        @Autowired
        private ProductService productService;

        /*
         * =====================================================
         * CREATE PRODUCT (ADMIN)
         * =====================================================
         */
        @PostMapping("/admin/categories/{categoryId}/products")
        public ResponseEntity<ProductDTO> addProduct(
                        @Valid @RequestBody Product product,
                        @PathVariable Long categoryId) {

                ProductDTO savedProduct = productService.addProduct(categoryId, product);
                return new ResponseEntity<>(savedProduct, HttpStatus.CREATED);
        }

        /*
         * =====================================================
         * GET ONE PRODUCT
         * =====================================================
         */
        @GetMapping("/public/products/{productId}")
        public ResponseEntity<ProductDTO> getProductById(
                        @PathVariable Long productId) {

                ProductDTO productDTO = productService.getProductById(productId);
                return ResponseEntity.ok(productDTO);
        }

        /*
         * =====================================================
         * GET ALL PRODUCTS (PAGINATION – CHUẨN)
         * =====================================================
         */
        @GetMapping("/public/products")
        public ResponseEntity<ProductResponse> getAllProducts(
                        @RequestParam(defaultValue = AppConstants.PAGE_NUMBER) Integer pageNumber,
                        @RequestParam(defaultValue = AppConstants.PAGE_SIZE) Integer pageSize,
                        @RequestParam(defaultValue = AppConstants.SORT_PRODUCTS_BY) String sortBy,
                        @RequestParam(defaultValue = AppConstants.SORT_DIR) String sortOrder) {

                ProductResponse productResponse = productService.getAllProducts(
                                pageNumber, // ✅ KHÔNG TRỪ
                                pageSize,
                                "id".equals(sortBy) ? "productId" : sortBy,
                                sortOrder);

                return ResponseEntity.ok(productResponse);
        }

        /*
         * =====================================================
         * GET PRODUCTS BY CATEGORY (PAGINATION)
         * =====================================================
         */
        @GetMapping("/public/categories/{categoryId}/products")
        public ResponseEntity<ProductResponse> getProductsByCategory(
                        @PathVariable Long categoryId,
                        @RequestParam(defaultValue = AppConstants.PAGE_NUMBER) Integer pageNumber,
                        @RequestParam(defaultValue = AppConstants.PAGE_SIZE) Integer pageSize,
                        @RequestParam(defaultValue = AppConstants.SORT_PRODUCTS_BY) String sortBy,
                        @RequestParam(defaultValue = AppConstants.SORT_DIR) String sortOrder) {

                ProductResponse productResponse = productService.searchByCategory(
                                categoryId,
                                pageNumber, // ✅ KHÔNG TRỪ
                                pageSize,
                                "id".equals(sortBy) ? "productId" : sortBy,
                                sortOrder);

                return ResponseEntity.ok(productResponse);
        }

        /*
         * =====================================================
         * SEARCH PRODUCT BY KEYWORD + CATEGORY
         * =====================================================
         */
        @GetMapping("/public/products/keyword/{keyword}")
        public ResponseEntity<ProductResponse> searchProductByKeyword(
                        @PathVariable String keyword,
                        @RequestParam(defaultValue = AppConstants.PAGE_NUMBER) Integer pageNumber,
                        @RequestParam(defaultValue = AppConstants.PAGE_SIZE) Integer pageSize,
                        @RequestParam(defaultValue = AppConstants.SORT_PRODUCTS_BY) String sortBy,
                        @RequestParam(defaultValue = AppConstants.SORT_DIR) String sortOrder,
                        @RequestParam(defaultValue = "0") Long categoryId) {

                ProductResponse productResponse = productService.searchProductByKeyword(
                                keyword,
                                categoryId,
                                pageNumber, // ✅ KHÔNG TRỪ
                                pageSize,
                                "id".equals(sortBy) ? "productId" : sortBy,
                                sortOrder);

                return ResponseEntity.ok(productResponse);
        }

        /*
         * =====================================================
         * GET PRODUCT IMAGE
         * =====================================================
         */
        @GetMapping("/public/products/image/{fileName}")
        public ResponseEntity<InputStreamResource> getImage(
                        @PathVariable String fileName) throws FileNotFoundException {

                InputStream imageStream = productService.getProductImage(fileName);

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.IMAGE_PNG);
                headers.setContentDispositionFormData("inline", fileName);

                return new ResponseEntity<>(
                                new InputStreamResource(imageStream),
                                headers,
                                HttpStatus.OK);
        }

        /*
         * =====================================================
         * UPDATE PRODUCT (ADMIN)
         * =====================================================
         */
        @PutMapping("/admin/products/{productId}")
        public ResponseEntity<ProductDTO> updateProduct(
                        @RequestBody Product product,
                        @PathVariable Long productId) {

                ProductDTO updatedProduct = productService.updateProduct(productId, product);

                return ResponseEntity.ok(updatedProduct);
        }

        /*
         * =====================================================
         * UPDATE PRODUCT IMAGE
         * =====================================================
         */
        @PutMapping("/admin/products/{productId}/image")
        public ResponseEntity<ProductDTO> updateProductImage(
                        @PathVariable Long productId,
                        @RequestParam("image") MultipartFile image) throws IOException {

                ProductDTO updatedProduct = productService.updateProductImage(productId, image);

                return ResponseEntity.ok(updatedProduct);
        }

        /*
         * =====================================================
         * DELETE PRODUCT
         * =====================================================
         */
        @DeleteMapping("/admin/products/{productId}")
        public ResponseEntity<String> deleteProduct(
                        @PathVariable Long productId) {

                String status = productService.deleteProduct(productId);
                return ResponseEntity.ok(status);
        }

        /*
         * =====================================================
         * 🔥 GET RELATED PRODUCTS (PUBLIC)
         * =====================================================
         */
        @GetMapping("/public/products/{productId}/related")
        public ResponseEntity<ProductResponse> getRelatedProducts(
                        @PathVariable Long productId,
                        @RequestParam Long categoryId,
                        @RequestParam(defaultValue = "6") Integer pageSize) {

                ProductResponse response = productService.getRelatedProducts(
                                productId,
                                categoryId,
                                pageSize);

                return ResponseEntity.ok(response);
        }

        /*
         * =====================================================
         * 🆕 GET NEW PRODUCTS (PUBLIC)
         * =====================================================
         */
        @GetMapping("/public/products/new")
        public ResponseEntity<ProductResponse> getNewProducts(
                        @RequestParam(defaultValue = "5") Integer pageSize) {

                ProductResponse response = productService.getNewProducts(pageSize);
                return ResponseEntity.ok(response);
        }

        /*
         * =====================================================
         * 🔥 GET DISCOUNT PRODUCTS (PUBLIC)
         * =====================================================
         */
        @GetMapping("/public/products/discount")
        public ResponseEntity<ProductResponse> getDiscountProducts(
                        @RequestParam(defaultValue = "5") Integer pageSize) {

                ProductResponse response = productService.getDiscountProducts(pageSize);
                return ResponseEntity.ok(response);
        }

        /*
         * =====================================================
         * 🔍 ADVANCED SEARCH PRODUCT
         * keyword + categoryId + minPrice + maxPrice
         * =====================================================
         */
        @GetMapping("/public/products/search")
        public ResponseEntity<ProductResponse> searchProductsAdvanced(
                        @RequestParam(required = false) String keyword,
                        @RequestParam(required = false) Long categoryId,
                        @RequestParam(required = false) Double minPrice,
                        @RequestParam(required = false) Double maxPrice,
                        @RequestParam(defaultValue = AppConstants.PAGE_NUMBER) Integer pageNumber,
                        @RequestParam(defaultValue = AppConstants.PAGE_SIZE) Integer pageSize,
                        @RequestParam(defaultValue = AppConstants.SORT_PRODUCTS_BY) String sortBy,
                        @RequestParam(defaultValue = AppConstants.SORT_DIR) String sortOrder) {

                ProductResponse productResponse = productService.searchProductsAdvanced(
                                keyword,
                                categoryId,
                                minPrice,
                                maxPrice,
                                pageNumber,
                                pageSize,
                                "id".equals(sortBy) ? "productId" : sortBy,
                                sortOrder);

                return ResponseEntity.ok(productResponse);
        }

}
