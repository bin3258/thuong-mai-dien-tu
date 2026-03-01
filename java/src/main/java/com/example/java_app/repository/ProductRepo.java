package com.example.java_app.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.java_app.entity.Product;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface ProductRepo extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    // 🔥 Tìm theo tên sản phẩm (gõ thiếu / đủ đều ra)
    Page<Product> findByProductNameContainingIgnoreCase(
            String keyword,
            Pageable pageable);

    // 🔥 Tìm theo ID danh mục
    Page<Product> findByCategoryCategoryId(
            Long categoryId,
            Pageable pageable);

    // 🔥 Tìm theo tên danh mục (để gõ "phụ kiện", "gia dụng")
    Page<Product> findByCategoryCategoryNameContainingIgnoreCase(
            String categoryName,
            Pageable pageable);

    Page<Product> findByCategoryCategoryIdAndProductIdNot(
            Long categoryId,
            Long productId,
            Pageable pageable);

    Page<Product> findByDiscountGreaterThan(Integer discount, Pageable pageable);

    @Query("""
            SELECT p FROM Product p
            WHERE
              (:keyword IS NULL OR LOWER(p.productName) LIKE LOWER(CONCAT('%', :keyword, '%')))
            AND
              (:categoryId IS NULL OR p.category.categoryId = :categoryId)
            AND
              (:minPrice IS NULL OR COALESCE(p.specialPrice, p.price) >= :minPrice)
            AND
              (:maxPrice IS NULL OR COALESCE(p.specialPrice, p.price) <= :maxPrice)
            """)
    Page<Product> searchAdvanced(
            @Param("keyword") String keyword,
            @Param("categoryId") Long categoryId,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            Pageable pageable);

}
