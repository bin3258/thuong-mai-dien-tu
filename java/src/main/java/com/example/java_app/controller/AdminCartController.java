package com.example.java_app.controller;

import com.example.java_app.payloads.AdminCartDTO;
import com.example.java_app.payloads.CartDTO;
import com.example.java_app.service.AdminCartService;
import com.example.java_app.service.CartService;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/admin/carts")
@RequiredArgsConstructor
public class AdminCartController {

    private final CartService cartService;
    private final AdminCartService adminCartService;

    @GetMapping
    public List<AdminCartDTO> getAllCartsForAdmin() {
        return cartService.getAllCartsForAdmin();
    }

    @GetMapping("/user/email/{email}")
    public CartDTO getCartByUserEmail(@PathVariable String email) {
        return adminCartService.getCartByUserEmail(email);
    }

    @GetMapping("/{cartId}")
    public AdminCartDTO getCartForAdminById(@PathVariable Long cartId) {
        return adminCartService.getCartForAdminById(cartId);
    }

    // 🔥 DELETE CART (ADMIN)
    @DeleteMapping("/{cartId}")
    public ResponseEntity<?> deleteCart(@PathVariable Long cartId) {
        adminCartService.deleteCartById(cartId);
        return ResponseEntity.ok().build();
    }

}
