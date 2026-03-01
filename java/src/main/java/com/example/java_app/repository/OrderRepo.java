package com.example.java_app.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.java_app.entity.Order;

@Repository
public interface OrderRepo extends JpaRepository<Order, Long> {

    @Query("SELECT o FROM Order o WHERE o.email = ?1 AND o.orderId = ?2")
    Order findOrderByEmailAndOrderId(String email, Long orderId);

    List<Order> findAllByEmail(String email);

    List<Order> findAllByEmailAndOrderStatus(String email, String orderStatus);

    // 🔥 THÊM DÒNG NÀY
    List<Order> findAllByEmailAndOrderStatusAndPaymentStatus(
            String email,
            String orderStatus,
            String paymentStatus);
}