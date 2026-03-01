package com.example.java_app.payloads;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AdminCartItemDTO {
    private Long productId;
    private String productName;
    private String category;
    private Integer quantity;
    private Double price;
    private Double discount;
    private String image;
}
