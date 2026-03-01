package com.example.java_app.controller;

import com.example.java_app.payloads.ProductDTO;
import com.example.java_app.payloads.ProductResponse;
import com.example.java_app.payloads.CartDTO;
import com.example.java_app.payloads.OrderDTO;
import com.example.java_app.service.ProductService;
import com.example.java_app.service.CartService;
import com.example.java_app.service.OrderService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public/ai/context")
public class AiController {

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderService orderService;

    /*
     * =====================================================
     * 🔥 CONTEXT: TOÀN BỘ SẢN PHẨM (JSON CHUẨN)
     * =====================================================
     */
    @GetMapping("/products")
    public Map<String, Object> getProductsContext() {

        ProductResponse response = productService.getAllProducts(0, 20, "productId", "asc");

        List<Map<String, Object>> products = response.getContent().stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("productId", p.getProductId());
            map.put("name", p.getProductName());
            map.put("price", p.getSpecialPrice());
            map.put("image", p.getImage());
            map.put("category", p.getCategoryName());
            return map;
        }).collect(Collectors.toList());

        // 🔥 DANH MỤC RÕ RÀNG CHO AI
        List<String> categories = products.stream()
                .map(p -> (String) p.get("category"))
                .distinct()
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("categories", categories);
        result.put("products", products);

        return result;
    }

    @Autowired
    private CartService cartService;

    @GetMapping("/cart/{email}")
    public Map<String, Object> getCartContext(@PathVariable String email) {

        CartDTO cart = cartService.getCartByUserEmail(email);

        Map<String, Object> result = new HashMap<>();
        result.put("email", email);

        if (cart == null || cart.getProducts() == null || cart.getProducts().isEmpty()) {
            result.put("totalItems", 0);
            result.put("items", List.of());
            return result;
        }

        List<Map<String, Object>> items = cart.getProducts().stream().map(product -> {
            Map<String, Object> map = new HashMap<>();
            map.put("productId", product.getProductId());
            map.put("name", product.getProductName());
            map.put("price", product.getSpecialPrice());
            map.put("category", product.getCategoryName());
            map.put("image", product.getImage());
            map.put("quantity", 1); // ⚠️ vì ProductDTO không có quantity
            return map;
        }).toList();

        result.put("totalItems", items.size());
        result.put("items", items);

        return result;
    }

}
