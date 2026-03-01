package com.example.java_app.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.java_app.exceptions.APIException;
import com.example.java_app.exceptions.ResourceNotFoundException;
import com.example.java_app.payloads.OrderDTO;
import com.example.java_app.service.OrderService;
import com.example.java_app.repository.OrderRepo;
import com.example.java_app.entity.Order;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
public class OrderController {

    @Autowired
    private OrderService orderService;

    /* ===================== PLACE ORDER (COD / NORMAL) ===================== */

    @PostMapping("/public/users/{emailId}/carts/{cartId}/payments/{paymentMethod}/order")
    public ResponseEntity<OrderDTO> placeOrder(
            @PathVariable String emailId,
            @PathVariable Long cartId,
            @PathVariable String paymentMethod,
            @RequestBody OrderDTO orderDTO) {

        OrderDTO order = orderService.placeOrder(emailId, cartId, paymentMethod, orderDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    /* ===================== USER ORDERS ===================== */

    @GetMapping("/public/users/{emailId}/orders")
    public ResponseEntity<List<OrderDTO>> getOrdersByUser(@PathVariable String emailId) {
        return ResponseEntity.ok(orderService.getOrdersByUser(emailId));
    }

    @GetMapping("/public/users/{emailId}/orders/{orderId}")
    public ResponseEntity<OrderDTO> getOrderByUser(
            @PathVariable String emailId,
            @PathVariable Long orderId) {

        return ResponseEntity.ok(orderService.getOrder(emailId, orderId));
    }

    /* ===================== ADMIN UPDATE ORDER ===================== */

    @PutMapping("/admin/users/{emailId}/orders/{orderId}/orderStatus/{orderStatus}")
    public ResponseEntity<OrderDTO> updateOrderByUser(
            @PathVariable String emailId,
            @PathVariable Long orderId,
            @PathVariable String orderStatus) {

        return ResponseEntity.ok(
                orderService.updateOrder(emailId, orderId, orderStatus));
    }

    /* ===================== VNPAY – CREATE ORDER (PENDING) ===================== */

    /**
     * Node.js gọi API này TRƯỚC khi redirect sang VNPay
     */
    @PostMapping("/public/vnpay/create-order")
    public ResponseEntity<OrderDTO> createVnpayOrder(
            @RequestBody OrderDTO orderDTO) {

        if (orderDTO.getEmail() == null ||
                orderDTO.getAddressId() == null && orderDTO.getReceiverName() == null) {
            throw new APIException("Missing required order information");
        }

        String txnRef = orderDTO.getPayment() != null
                ? orderDTO.getPayment().getTxnRef()
                : null;

        if (txnRef == null) {
            throw new APIException("Missing txnRef");
        }

        OrderDTO order = orderService.placeOrderVnpay(
                orderDTO.getEmail(),
                orderDTO.getCartId(),
                txnRef,
                orderDTO);

        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    /* ===================== VNPAY – CONFIRM PAYMENT ===================== */

    /**
     * Node.js gọi API này SAU khi verify VNPay thành công
     */
    @PostMapping("/public/vnpay/confirm")
    public ResponseEntity<OrderDTO> confirmVnpayPayment(
            @RequestBody Map<String, String> body) {

        String txnRef = body.get("txnRef");

        if (txnRef == null) {
            throw new APIException("Missing txnRef");
        }

        OrderDTO order = orderService.confirmVnpayPayment(txnRef);
        return ResponseEntity.ok(order);
    }

    /* ===================== GET MY ORDER ===================== */

    @GetMapping("/orders/me/{orderId}")
    public ResponseEntity<OrderDTO> getMyOrder(
            @PathVariable Long orderId,
            java.security.Principal principal) {

        return ResponseEntity.ok(
                orderService.getOrder(principal.getName(), orderId));
    }

    @GetMapping("/orders/me")
    public ResponseEntity<List<OrderDTO>> getMyOrders(
            @RequestParam(required = false) String status,
            Principal principal) {

        String email = principal.getName();

        if (status != null) {
            return ResponseEntity.ok(
                    orderService.getOrdersByUserAndStatus(email, status));
        }

        return ResponseEntity.ok(
                orderService.getOrdersByUser(email));
    }

    @PutMapping("/orders/{orderId}/address")

    public ResponseEntity<OrderDTO> updateShippingAddress(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> body,
            Principal principal) {

        String address = body.get("shippingAddress");
        String distanceStr = body.get("distanceKm");

        if (address == null || distanceStr == null) {
            throw new APIException("Missing address or distance");
        }

        double distanceKm = Double.parseDouble(distanceStr);

        OrderDTO order = orderService.updateShippingAddress(
                principal.getName(),
                orderId,
                address,
                distanceKm);

        return ResponseEntity.ok(order);
    }

}
