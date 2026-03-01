package com.example.java_app.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.java_app.entity.Payment;

@Repository
public interface PaymentRepo extends JpaRepository<Payment, Long> {

    // Tìm payment theo mã giao dịch VNPay
    Optional<Payment> findByTxnRef(String txnRef);
}
