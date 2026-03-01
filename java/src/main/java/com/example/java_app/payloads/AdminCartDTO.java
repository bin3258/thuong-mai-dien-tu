package com.example.java_app.payloads;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AdminCartDTO {
    private Long cartId;
    private String userEmail;
    private Double totalPrice;
    private Integer totalItems;
    private List<AdminCartItemDTO> items;
}
