package com.example.java_app.payloads;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ReviewResponseDTO {

    private Long reviewId;
    private String userName;
    private String userEmail;
    private int rating;
    private String content;
    private boolean verified;
    private LocalDateTime createdAt;
    private List<String> imageUrls;
    private String adminReply;
    private LocalDateTime repliedAt;
    private String productName;
}