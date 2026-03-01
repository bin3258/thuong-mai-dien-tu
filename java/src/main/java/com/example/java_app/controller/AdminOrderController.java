package com.example.java_app.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import lombok.RequiredArgsConstructor;

import com.example.java_app.exceptions.APIException;
import com.example.java_app.exceptions.ResourceNotFoundException;
import com.example.java_app.payloads.AdminOrderDTO;
import com.example.java_app.payloads.OrderDTO;
import com.example.java_app.repository.OrderRepo;
import com.example.java_app.service.AdminOrderService;
import com.example.java_app.service.OrderService;
import com.example.java_app.entity.Order;
@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final AdminOrderService adminOrderService;
    @Autowired
    private OrderService orderService;
    @Autowired
    private OrderRepo orderRepo;

    /*
     * =====================
     * GET ALL ORDERS
     * =====================
     */
    @GetMapping
    public List<AdminOrderDTO> getAllOrdersForAdmin(
            @RequestParam(defaultValue = "orderDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortOrder) {

        return adminOrderService.getAllOrdersForAdmin(sortBy, sortOrder);
    }

    /*
     * =====================
     * GET ORDER BY ID
     * =====================
     */
    @GetMapping("/{orderId}")
    public AdminOrderDTO getOrderForAdminById(@PathVariable Long orderId) {
        return adminOrderService.getOrderForAdminById(orderId);
    }

    /*
     * =====================
     * UPDATE ORDER STATUS
     * =====================
     */
    @PutMapping("/{orderId}/status")
    public ResponseEntity<OrderDTO> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> body) {

        String status = body.get("status");

        if (status == null) {
            throw new APIException("Missing status");
        }

        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "orderId", orderId));

        OrderDTO dto = orderService.updateOrder(order.getEmail(), orderId, status);

        return ResponseEntity.ok(dto);
    }

}
