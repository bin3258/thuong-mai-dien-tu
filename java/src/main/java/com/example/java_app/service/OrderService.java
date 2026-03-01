package com.example.java_app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;

import com.example.java_app.payloads.OrderDTO;
import com.example.java_app.payloads.OrderResponse;

public interface OrderService {

    // COD
    OrderDTO placeOrder(String emailId, Long cartId, String paymentMethod, OrderDTO orderDTO);

    // VNPAY: tạo order PENDING trước khi redirect
    OrderDTO placeOrderVnpay(String emailId, Long cartId, String txnRef, OrderDTO orderDTO);

    // VNPAY: confirm sau callback
    OrderDTO confirmVnpayPayment(String txnRef);

    OrderDTO getOrder(String emailId, Long orderId);

    List<OrderDTO> getOrdersByUser(String emailId);

    OrderResponse getAllOrders(
            Integer pageNumber,
            Integer pageSize,
            String sortBy,
            String sortOrder);

    OrderDTO updateOrder(String emailId, Long orderId, String orderStatus);

    List<OrderDTO> getOrdersByUserAndStatus(String emailId, String status);

    OrderDTO updateShippingAddress(
            String emailId,
            Long orderId,
            String shippingAddress,
            Double distanceKm);
}
