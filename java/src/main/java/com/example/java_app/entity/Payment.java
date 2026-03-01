package com.example.java_app.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "payments")
@AllArgsConstructor
@NoArgsConstructor
public class Payment {
    private LocalDateTime paymentDate;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentId;

    /* ================== ORDER RELATION ================== */
    @OneToOne(mappedBy = "payment", cascade = { CascadeType.PERSIST, CascadeType.MERGE })
    private Order order;

    /* ================== PAYMENT INFO ================== */

    @NotBlank
    @Size(min = 3, message = "Payment method must contain at least 3 characters")
    @Column(nullable = false)
    private String paymentMethod;

    @NotBlank
    @Column(nullable = false)
    private String paymentStatus; // PENDING / PAID / FAILED

    /* ================== VNPAY TXN REF (BẮT BUỘC) ================== */

    @Column(name = "txn_ref", unique = true, nullable = false)
    private String txnRef;
    private Long cartId;
}
