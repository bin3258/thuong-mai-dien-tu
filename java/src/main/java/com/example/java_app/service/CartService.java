package com.example.java_app.service;

import java.util.List;

import com.example.java_app.entity.Cart;
import com.example.java_app.payloads.AdminCartDTO;
import com.example.java_app.payloads.CartDTO;

public interface CartService {
    Cart getCartById(Long cartId);

    // ===== EXISTING =====
    CartDTO addProductToCart(Long cartId, Long productId, Integer quantity);

    List<CartDTO> getAllCarts();

    CartDTO getCart(String emailId, Long cartId);

    CartDTO updateProductQuantityInCart(Long cartId, Long productId, Integer quantity);

    void updateProductInCarts(Long cartId, Long productId);

    String deleteProductFromCart(Long cartId, Long productId);

    // ===== NEW (JWT BASED) =====
    CartDTO getCartByUserEmail(String email);

    // CartService.java
    void clearCartOfCurrentUser();

    void clearCartByEmail(String email);

    void deleteProductFromUserCart(String email, Long productId);

    CartDTO updateProductQuantityByEmail(String email, Long productId, Integer quantity);

    // Thêm các dòng này nếu chưa có
    CartDTO addProductToCartByEmail(String email, Long productId, Integer quantity);

    void clearCartByCartId(Long cartId);

    List<AdminCartDTO> getAllCartsForAdmin();
}
