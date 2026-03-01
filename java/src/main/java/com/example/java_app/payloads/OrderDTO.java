package com.example.java_app.payloads;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {

    private Long orderId;
    private String email;
    private List<OrderItemDTO> orderItems = new ArrayList<>();
    private LocalDate orderDate;
    private PaymentDTO payment;
    private Double totalAmount;
    private String orderStatus;
    private String paymentStatus;
    private Double shippingFee;

    private String shippingAddress; // nếu không dùng có thể xóa
    private Long cartId;
    // ❌ BỎ @NotBlank
    private String receiverName;
    private String receiverPhone;

    private String shippingStreet;
    private String shippingWard;
    private String shippingDistrict;
    private String shippingCity;
    private String shippingCountry;
    private String shippingPincode;

    private Double distanceKm;
    private Long addressId;
}
