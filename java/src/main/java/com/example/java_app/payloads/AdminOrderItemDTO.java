package com.example.java_app.payloads;

import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AdminOrderItemDTO {

    private Long productId;
    private String productName;
    private Integer quantity;
    private Double price; // map từ orderedProductPrice
}
