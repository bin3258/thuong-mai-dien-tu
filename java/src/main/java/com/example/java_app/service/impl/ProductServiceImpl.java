package com.example.java_app.service.impl;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.java_app.entity.Cart;
import com.example.java_app.entity.Category;
import com.example.java_app.entity.Product;
import com.example.java_app.exceptions.APIException;
import com.example.java_app.exceptions.ResourceNotFoundException;
import com.example.java_app.payloads.ProductDTO;
import com.example.java_app.payloads.ProductResponse;
import com.example.java_app.repository.CartRepo;
import com.example.java_app.repository.CategoryRepo;
import com.example.java_app.repository.ProductRepo;
import com.example.java_app.service.CartService;
import com.example.java_app.service.FileService;
import com.example.java_app.service.ProductService;

import jakarta.transaction.Transactional;

@Transactional
@Service
public class ProductServiceImpl implements ProductService {

        @Autowired
        private ProductRepo productRepo;

        @Autowired
        private CategoryRepo categoryRepo;

        @Autowired
        private CartRepo cartRepo;

        @Autowired
        private CartService cartService;

        @Autowired
        private FileService fileService;

        @Value("${project.image}")
        private String path;

        /*
         * =====================================================
         * CORE MAPPER
         * =====================================================
         */
        private ProductDTO mapToDTO(Product product) {

                ProductDTO dto = new ProductDTO();
                dto.setProductId(product.getProductId());
                dto.setProductName(product.getProductName());
                dto.setImage(product.getImage());
                dto.setDescription(product.getDescription());
                dto.setQuantity(product.getQuantity());
                dto.setPrice(product.getPrice());
                dto.setDiscount(product.getDiscount());
                dto.setSpecialPrice(product.getSpecialPrice());

                if (product.getCategory() != null) {
                        dto.setCategoryId(product.getCategory().getCategoryId());
                        dto.setCategoryName(product.getCategory().getCategoryName());
                }

                return dto;
        }

        /*
         * =====================================================
         * CREATE PRODUCT
         * =====================================================
         */
        @Override
        public ProductDTO addProduct(Long categoryId, Product product) {

                Category category = categoryRepo.findById(categoryId)
                                .orElseThrow(() -> new ResourceNotFoundException("Category", "categoryId", categoryId));

                boolean exists = category.getProducts().stream()
                                .anyMatch(p -> p.getProductName().equalsIgnoreCase(product.getProductName())
                                                && p.getDescription().equalsIgnoreCase(product.getDescription()));

                if (exists) {
                        throw new APIException("Product already exists");
                }

                product.setImage("default.png");
                product.setCategory(category);

                double specialPrice = product.getPrice() - ((product.getDiscount() * 0.01) * product.getPrice());
                product.setSpecialPrice(specialPrice);

                Product saved = productRepo.save(product);
                return mapToDTO(saved);
        }

        /*
         * =====================================================
         * GET ALL PRODUCTS
         * =====================================================
         */
        @Override
        public ProductResponse getAllProducts(
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder) {

                Sort sort = sortOrder.equalsIgnoreCase("asc")
                                ? Sort.by(sortBy).ascending()
                                : Sort.by(sortBy).descending();

                Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
                Page<Product> page = productRepo.findAll(pageable);

                List<ProductDTO> content = page.getContent()
                                .stream()
                                .map(this::mapToDTO)
                                .toList();

                ProductResponse response = new ProductResponse();
                response.setContent(content);
                response.setPageNumber(page.getNumber());
                response.setPageSize(page.getSize());
                response.setTotalElements(page.getTotalElements());
                response.setTotalPages(page.getTotalPages());
                response.setLastPage(page.isLast());

                return response;
        }

        /*
         * =====================================================
         * GET PRODUCT BY ID
         * =====================================================
         */
        @Override
        public ProductDTO getProductById(Long productId) {

                Product product = productRepo.findById(productId)
                                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

                return mapToDTO(product);
        }

        /*
         * =====================================================
         * SEARCH BY CATEGORY
         * =====================================================
         */
        @Override
        public ProductResponse searchByCategory(
                        Long categoryId,
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder) {

                Sort sort = sortOrder.equalsIgnoreCase("asc")
                                ? Sort.by(sortBy).ascending()
                                : Sort.by(sortBy).descending();

                Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
                Page<Product> page = productRepo.findByCategoryCategoryId(categoryId, pageable);

                List<ProductDTO> content = page.getContent()
                                .stream()
                                .map(this::mapToDTO)
                                .toList();

                ProductResponse response = new ProductResponse();
                response.setContent(content);
                response.setPageNumber(page.getNumber());
                response.setPageSize(page.getSize());
                response.setTotalElements(page.getTotalElements());
                response.setTotalPages(page.getTotalPages());
                response.setLastPage(page.isLast());

                return response;
        }

        /*
         * =====================================================
         * 🔥 SEARCH PRODUCT (NAME + CATEGORY NAME)
         * =====================================================
         */
        @Override
        public ProductResponse searchProductByKeyword(
                        String keyword,
                        Long categoryId,
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder) {

                Sort sort = sortOrder.equalsIgnoreCase("asc")
                                ? Sort.by(sortBy).ascending()
                                : Sort.by(sortBy).descending();

                Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
                String kw = keyword.trim();

                Page<Product> page;

                // 1️⃣ Có categoryId → search theo category
                if (categoryId != null && categoryId != 0) {
                        page = productRepo.findByCategoryCategoryId(categoryId, pageable);
                }
                // 2️⃣ Không có → search thông minh
                else {
                        // 🔥 Ưu tiên tên sản phẩm
                        page = productRepo.findByProductNameContainingIgnoreCase(kw, pageable);

                        // 🔥 Không có → search theo tên danh mục
                        if (page.isEmpty()) {
                                page = productRepo.findByCategoryCategoryNameContainingIgnoreCase(
                                                kw,
                                                pageable);
                        }
                }

                List<ProductDTO> content = page.getContent()
                                .stream()
                                .map(this::mapToDTO)
                                .toList();

                ProductResponse response = new ProductResponse();
                response.setContent(content);
                response.setPageNumber(page.getNumber());
                response.setPageSize(page.getSize());
                response.setTotalElements(page.getTotalElements());
                response.setTotalPages(page.getTotalPages());
                response.setLastPage(page.isLast());

                return response;
        }

        /*
         * =====================================================
         * UPDATE PRODUCT
         * =====================================================
         */
        @Override
        public ProductDTO updateProduct(Long productId, Product product) {

                Product dbProduct = productRepo.findById(productId)
                                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

                dbProduct.setProductName(product.getProductName());
                dbProduct.setDescription(product.getDescription());
                dbProduct.setQuantity(product.getQuantity());
                dbProduct.setPrice(product.getPrice());
                dbProduct.setDiscount(product.getDiscount());

                if (product.getCategoryId() != null) {
                        Category category = categoryRepo.findById(product.getCategoryId())
                                        .orElseThrow(() -> new ResourceNotFoundException("Category", "categoryId",
                                                        product.getCategoryId()));
                        dbProduct.setCategory(category);
                }

                double specialPrice = dbProduct.getPrice() - ((dbProduct.getDiscount() * 0.01) * dbProduct.getPrice());
                dbProduct.setSpecialPrice(specialPrice);

                Product saved = productRepo.save(dbProduct);

                List<Cart> carts = cartRepo.findCartsByProductId(productId);
                carts.forEach(cart -> cartService.updateProductInCarts(cart.getCartId(), productId));

                return mapToDTO(saved);
        }

        /*
         * =====================================================
         * UPDATE PRODUCT IMAGE
         * =====================================================
         */
        @Override
        public ProductDTO updateProductImage(Long productId, MultipartFile image)
                        throws IOException {

                Product product = productRepo.findById(productId)
                                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

                String fileName = fileService.uploadImage(path, image);
                product.setImage(fileName);

                return mapToDTO(productRepo.save(product));
        }

        /*
         * =====================================================
         * DELETE PRODUCT
         * =====================================================
         */
        @Override
        public String deleteProduct(Long productId) {

                Product product = productRepo.findById(productId)
                                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

                List<Cart> carts = cartRepo.findCartsByProductId(productId);
                carts.forEach(cart -> cartService.deleteProductFromCart(cart.getCartId(), productId));

                productRepo.delete(product);
                return "Product deleted successfully";
        }

        /*
         * =====================================================
         * GET PRODUCT IMAGE
         * =====================================================
         */
        @Override
        public InputStream getProductImage(String fileName)
                        throws FileNotFoundException {

                return fileService.getResource(path, fileName);
        }

        /*
         * =====================================================
         * RELATED PRODUCTS
         * =====================================================
         */
        @Override
        public ProductResponse getRelatedProducts(
                        Long productId,
                        Long categoryId,
                        Integer pageSize) {

                categoryRepo.findById(categoryId)
                                .orElseThrow(() -> new ResourceNotFoundException("Category", "categoryId", categoryId));

                Pageable pageable = PageRequest.of(
                                0,
                                pageSize,
                                Sort.by("productId").descending());

                Page<Product> page = productRepo.findByCategoryCategoryIdAndProductIdNot(
                                categoryId,
                                productId,
                                pageable);

                List<ProductDTO> content = page.getContent()
                                .stream()
                                .map(this::mapToDTO)
                                .toList();

                ProductResponse response = new ProductResponse();
                response.setContent(content);
                response.setPageNumber(0);
                response.setPageSize(pageSize);
                response.setTotalElements(page.getTotalElements());
                response.setTotalPages(page.getTotalPages());
                response.setLastPage(true);

                return response;
        }

        private ProductResponse mapToProductResponse(Page<Product> page) {

                List<ProductDTO> productDTOs = page.getContent()
                                .stream()
                                .map(this::mapToDTO)
                                .toList();

                ProductResponse response = new ProductResponse();
                response.setContent(productDTOs);
                response.setPageNumber(page.getNumber());
                response.setPageSize(page.getSize());
                response.setTotalElements(page.getTotalElements());
                response.setTotalPages(page.getTotalPages());
                response.setLastPage(page.isLast());

                return response;
        }

        @Override
        public ProductResponse getNewProducts(Integer pageSize) {

                Pageable pageable = PageRequest.of(
                                0,
                                pageSize,
                                Sort.by(Sort.Direction.DESC, "productId"));

                Page<Product> page = productRepo.findAll(pageable);
                return mapToProductResponse(page);
        }

        @Override
        public ProductResponse getDiscountProducts(Integer pageSize) {

                Pageable pageable = PageRequest.of(
                                0,
                                pageSize,
                                Sort.by(Sort.Direction.DESC, "discount"));

                Page<Product> page = productRepo.findByDiscountGreaterThan(0, pageable);
                return mapToProductResponse(page);
        }

        @Override
        public ProductResponse searchProductsAdvanced(
                        String keyword,
                        Long categoryId,
                        Double minPrice,
                        Double maxPrice,
                        Integer pageNumber,
                        Integer pageSize,
                        String sortBy,
                        String sortOrder) {

                Pageable pageable = PageRequest.of(
                                pageNumber,
                                pageSize,
                                sortOrder.equalsIgnoreCase("asc")
                                                ? Sort.by(sortBy).ascending()
                                                : Sort.by(sortBy).descending());

                Page<Product> productPage = productRepo.searchAdvanced(
                                (keyword == null || keyword.isBlank()) ? null : keyword,
                                categoryId,
                                minPrice,
                                maxPrice,
                                pageable);

                return mapToProductResponse(productPage);
        }

}
