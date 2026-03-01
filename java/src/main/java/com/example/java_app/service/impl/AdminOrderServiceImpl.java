package com.example.java_app.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Sort;

import lombok.RequiredArgsConstructor;

import com.example.java_app.entity.Order;
import com.example.java_app.payloads.AdminOrderDTO;
import com.example.java_app.payloads.AdminOrderItemDTO;
import com.example.java_app.repository.OrderItemRepo;
import com.example.java_app.repository.OrderRepo;
import com.example.java_app.service.AdminOrderService;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminOrderServiceImpl implements AdminOrderService {

    private final OrderRepo orderRepo;
    private final OrderItemRepo orderItemRepo;

    /*
     * =====================
     * GET ALL ORDERS
     * =====================
     */
    @Override
    public List<AdminOrderDTO> getAllOrdersForAdmin(String sortBy, String sortOrder) {

        Sort sort = "DESC".equalsIgnoreCase(sortOrder)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return orderRepo.findAll(sort)
                .stream()
                .map(this::mapToAdminDTO)
                .toList();
    }

    /*
     * =====================
     * GET ORDER BY ID
     * =====================
     */
    @Override
    public AdminOrderDTO getOrderForAdminById(Long orderId) {

        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        System.out.println("SHIP FEE = " + order.getShippingFee());

        return mapToAdminDTO(order);
    }

    /*
     * =====================
     * UPDATE ORDER STATUS
     * Shopee-style flow
     * =====================
     */
    @Override
    public void updateOrderStatus(Long orderId, String newStatus) {

        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        String currentStatus = order.getOrderStatus();

        switch (newStatus) {

            case "ACCEPTED" -> {
                if (!"CREATED".equals(currentStatus)) {
                    throw new IllegalStateException(
                            "Chỉ có thể ACCEPT đơn hàng từ trạng thái CREATED");
                }
                order.setOrderStatus("ACCEPTED");
            }

            case "SHIPPED" -> {
                if (!"ACCEPTED".equals(currentStatus)) {
                    throw new IllegalStateException(
                            "Chỉ có thể SHIP đơn hàng từ trạng thái ACCEPTED");
                }
                // Shopee-style: chưa thanh toán vẫn ship (COD)
                order.setOrderStatus("SHIPPED");
            }

            case "DONE" -> {
                if (!"SHIPPED".equals(currentStatus)) {
                    throw new IllegalStateException(
                            "Chỉ có thể DONE đơn hàng từ trạng thái SHIPPED");
                }
                order.setOrderStatus("DONE");
            }

            default -> throw new IllegalArgumentException("Trạng thái đơn hàng không hợp lệ");
        }

        orderRepo.save(order);
    }

    /*
     * =====================
     * MAP ENTITY → DTO
     * =====================
     */
    private AdminOrderDTO mapToAdminDTO(Order order) {

        AdminOrderDTO dto = new AdminOrderDTO();

        dto.setOrderId(order.getOrderId());
        dto.setUserEmail(order.getEmail());
        dto.setOrderDate(order.getOrderDate());
        dto.setShippingFee(order.getShippingFee());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setOrderStatus(order.getOrderStatus());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setPaymentStatus(order.getPaymentStatus());
        dto.setReceiverName(order.getReceiverName());
        dto.setReceiverPhone(order.getReceiverPhone());

        dto.setShippingStreet(order.getShippingStreet());
        dto.setShippingWard(order.getShippingWard());
        dto.setShippingDistrict(order.getShippingDistrict());
        dto.setShippingCity(order.getShippingCity());
        dto.setShippingCountry(order.getShippingCountry());
        dto.setShippingPincode(order.getShippingPincode());

        dto.setDistanceKm(order.getDistanceKm());
        List<AdminOrderItemDTO> items = orderItemRepo
                .findByOrder_OrderId(order.getOrderId())
                .stream()
                .map(oi -> new AdminOrderItemDTO(
                        oi.getProduct().getProductId(),
                        oi.getProduct().getProductName(),
                        oi.getQuantity(),
                        oi.getOrderedProductPrice()))
                .toList();

        dto.setItems(items);
        dto.setTotalItems(items.size());

        return dto;
    }
}
