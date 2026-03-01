package com.example.java_app.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.example.java_app.entity.Cart;
import com.example.java_app.entity.User;

@Repository
public interface CartRepo extends JpaRepository<Cart, Long> {

    /**
     * 🔴 (GIỮ LẠI – KHÔNG ĐỤNG)
     * Lấy cart theo email user + cartId
     */
    @Query("""
                SELECT DISTINCT c
                FROM Cart c
                LEFT JOIN FETCH c.cartItems ci
                LEFT JOIN FETCH ci.product
                WHERE c.user.email = ?1
                  AND c.cartId = ?2
            """)
    Cart findCartByEmailAndCartId(String email, Long cartId);

    /**
     * ✅ (BỔ SUNG – QUAN TRỌNG)
     * Lấy cart duy nhất của user
     */
    Optional<Cart> findByUser(User user);

    /**
     * 🔴 (GIỮ LẠI)
     * Lấy tất cả cart chứa product (update giá)
     */
    @Query("""
                SELECT DISTINCT c
                FROM Cart c
                JOIN FETCH c.cartItems ci
                JOIN FETCH ci.product p
                WHERE p.productId = ?1
            """)
    List<Cart> findCartsByProductId(Long productId);

    @Query("""
                SELECT DISTINCT c
                FROM Cart c
                LEFT JOIN FETCH c.cartItems ci
                LEFT JOIN FETCH ci.product
                WHERE c.user = ?1
            """)

    Optional<Cart> findByUserFetchItems(User user);

    Optional<Cart> findByUser_UserId(Long userId);

    @Query("""
                SELECT c FROM Cart c
                LEFT JOIN FETCH c.cartItems ci
                LEFT JOIN FETCH ci.product p
                LEFT JOIN FETCH p.category
                WHERE c.user.userId = :userId
            """)
    Optional<Cart> findCartWithItemsByUserId(@Param("userId") Long userId);


    
    @Modifying
    @Transactional
    @Query("DELETE FROM Cart c WHERE c.cartId = :cartId")
    void deleteByCartId(@Param("cartId") Long cartId);
}
