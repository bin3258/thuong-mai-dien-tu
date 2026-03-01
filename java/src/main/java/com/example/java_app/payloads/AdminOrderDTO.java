package com.example.java_app.payloads;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class AdminOrderDTO {

    private Long orderId;
    private String userEmail;

    private LocalDate orderDate;

    private Double totalAmount;
    private String orderStatus;
    private String paymentMethod;
    private String paymentStatus;
    private Double shippingFee;
    private Integer totalItems;

    /* ===== SHIPPING INFO ===== */
    private String receiverName;
    private String receiverPhone;

    private String shippingStreet;
    private String shippingWard;
    private String shippingDistrict;
    private String shippingCity;
    private String shippingCountry;
    private String shippingPincode;

    private Double distanceKm;

    /* ===== ITEMS ===== */
    private List<AdminOrderItemDTO> items;
}