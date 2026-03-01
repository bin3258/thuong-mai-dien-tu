package com.example.java_app.service;

import com.example.java_app.entity.Cart;
import com.example.java_app.payloads.AdminCartDTO;
import com.example.java_app.payloads.AdminCartItemDTO;
import com.example.java_app.payloads.CartDTO;
import com.example.java_app.payloads.ProductDTO;
import com.example.java_app.repository.CartItemRepo;
import com.example.java_app.repository.CartRepo;
import com.example.java_app.repository.UserRepo;

import org.springframework.transaction.annotation.Transactional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminCartService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private CartRepo cartRepo;

    // ===== API bạn đang dùng: /api/admin/carts/user/email/{email} =====
    @Transactional
    public CartDTO getCartByUserEmail(String email) {
        var user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        var cart = cartRepo.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        return mapToDTO(cart);
    }

    // ===== API mới để React-Admin Show: /api/admin/carts/{cartId} =====
    @Transactional
    public AdminCartDTO getCartForAdminById(Long cartId) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        return mapToAdminDTO(cart);
    }

    /*
     * ======================
     * MAP ENTITY → CartDTO (user/email)
     * ======================
     */
    private CartDTO mapToDTO(Cart cart) {
        CartDTO dto = new CartDTO();
        dto.setCartId(cart.getCartId());
        dto.setTotalPrice(cart.getTotalPrice());

        if (cart.getCartItems() != null) {
            dto.setProducts(
                    cart.getCartItems().stream().map(ci -> {
                        var p = ci.getProduct();

                        ProductDTO product = new ProductDTO();
                        product.setProductId(p.getProductId());
                        product.setProductName(p.getProductName());
                        product.setImage(p.getImage());
                        product.setDescription(p.getDescription());
                        product.setQuantity(ci.getQuantity());
                        product.setPrice(p.getPrice());
                        product.setDiscount(ci.getDiscount());
                        product.setSpecialPrice(ci.getProductPrice());
                        product.setCategoryName(
                                p.getCategory() != null
                                        ? p.getCategory().getCategoryName()
                                        : null);
                        return product;
                    }).toList());
        }

        return dto;
    }

    /*
     * ======================
     * MAP ENTITY → AdminCartDTO (admin show)
     * ======================
     */
    private AdminCartDTO mapToAdminDTO(Cart cart) {
        AdminCartDTO dto = new AdminCartDTO();
        dto.setCartId(cart.getCartId());
        dto.setTotalPrice(cart.getTotalPrice());

        // nếu entity Cart có user
        if (cart.getUser() != null) {
            dto.setUserEmail(cart.getUser().getEmail());
        }

        List<AdminCartItemDTO> items = (cart.getCartItems() == null)
                ? List.of()
                : cart.getCartItems().stream().map(ci -> {
                    var p = ci.getProduct();

                    return new AdminCartItemDTO(
                            p.getProductId(),
                            p.getProductName(),
                            (p.getCategory() != null ? p.getCategory().getCategoryName() : null),
                            ci.getQuantity(),
                            ci.getProductPrice(),
                            ci.getDiscount(),
                            p.getImage());
                }).toList();

        dto.setItems(items);
        dto.setTotalItems(items.size());

        return dto;
    }

    @Autowired
    private CartItemRepo cartItemRepo;

    @Transactional
    public void deleteCartById(Long cartId) {

        // 1️⃣ Xóa cart_items trước
        cartItemRepo.deleteByCartId(cartId);

        // 2️⃣ Xóa cart BẰNG JPQL DELETE
        cartRepo.deleteByCartId(cartId);
    }

}
