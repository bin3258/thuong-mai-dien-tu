package com.example.java_app.service;

import java.util.List;
import com.example.java_app.payloads.AdminOrderDTO;

public interface AdminOrderService {

    /* =====================
       GET ALL ORDERS (ADMIN)
       ===================== */
    List<AdminOrderDTO> getAllOrdersForAdmin(String sortBy, String sortOrder);

    /* =====================
       GET ORDER BY ID
       ===================== */
    AdminOrderDTO getOrderForAdminById(Long orderId);

    /* =====================
       UPDATE ORDER STATUS
       Shopee-style flow
       ===================== */
    void updateOrderStatus(Long orderId, String newStatus);
}
