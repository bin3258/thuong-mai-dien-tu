package com.example.java_app.service;

import com.example.java_app.entity.Review;
import com.example.java_app.payloads.ReviewResponseDTO;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;
import java.util.List;

public interface ReviewService {

    List<ReviewResponseDTO> getReviewsByProduct(Long productId);

    ReviewResponseDTO createReview(Long productId, int rating, String content);

    ReviewResponseDTO replyReview(Long reviewId, String reply);

    ReviewResponseDTO updateReview(
            Long reviewId,
            String content,
            int rating);

    ReviewResponseDTO updateAdminReply(Long reviewId, String reply);

    List<String> uploadReviewImages(
            Long reviewId,
            List<MultipartFile> files)
            throws IOException;

    List<ReviewResponseDTO> getAllReviews();
    ReviewResponseDTO getReviewById(Long reviewId);
}