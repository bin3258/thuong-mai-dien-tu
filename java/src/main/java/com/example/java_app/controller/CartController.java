package com.example.java_app.controller;

import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.example.java_app.payloads.CartDTO;
import com.example.java_app.service.CartService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/cart")
@SecurityRequirement(name = "E-Commerce Application")
public class CartController {

    @Autowired
    private CartService cartService;

    // =========================
    // GET MY CART (JWT)
    // =========================
    @GetMapping("/me")
    public ResponseEntity<CartDTO> getMyCart(Authentication authentication) {

        String email = authentication.getName();
        return ResponseEntity.ok(
                cartService.getCartByUserEmail(email));
    }

    // =========================
    // CLEAR MY CART (JWT)
    // =========================
    @DeleteMapping("/me")
    public ResponseEntity<String> clearMyCart(Authentication authentication) {

        String email = authentication.getName();
        cartService.clearCartByEmail(email);

        return ResponseEntity.ok("Cart cleared");
    }

    // =========================
    // ADMIN: GET ALL CARTS
    // =========================
    @GetMapping("/admin/all")
    public ResponseEntity<List<CartDTO>> getAllCarts() {
        return ResponseEntity.ok(cartService.getAllCarts());
    }

    @DeleteMapping("/me/product/{productId}")
    public ResponseEntity<?> deleteProductFromMyCart(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long productId) {

        cartService.deleteProductFromUserCart(
                userDetails.getUsername(),
                productId);

        return ResponseEntity.ok("Deleted");
    }

    @PutMapping("/me/product/{productId}/quantity/{quantity}")
    public ResponseEntity<CartDTO> updateCartProductQuantity(
            Authentication authentication,
            @PathVariable Long productId,
            @PathVariable Integer quantity) {

        String email = authentication.getName();
        CartDTO updatedCart = cartService.updateProductQuantityByEmail(email, productId, quantity);
        return ResponseEntity.ok(updatedCart);
    }
        // =========================
    // ADD PRODUCT TO MY CART (JWT)
    // =========================
    @PostMapping("/me/product/{productId}/quantity/{quantity}")
    public ResponseEntity<CartDTO> addProductToMyCart(
            Authentication authentication,
            @PathVariable Long productId,
            @PathVariable Integer quantity) {

        String email = authentication.getName();
        CartDTO cartDTO = cartService.addProductToCartByEmail(email, productId, quantity);
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).body(cartDTO);
    }
}
