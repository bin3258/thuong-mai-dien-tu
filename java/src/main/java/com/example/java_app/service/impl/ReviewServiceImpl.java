package com.example.java_app.service.impl;

import com.example.java_app.entity.*;
import com.example.java_app.payloads.ReviewResponseDTO;
import com.example.java_app.repository.*;
import com.example.java_app.service.FileService;
import com.example.java_app.service.ReviewService;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewImageRepository reviewImageRepository;
    private final UserRepo userRepository;
    private final ProductRepo productRepository;
    private final OrderItemRepo orderItemRepository;

    @Value("${project.image}")
    private String path;

    @Autowired
    private FileService fileService;

    // ================= GET REVIEWS =================
    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponseDTO> getReviewsByProduct(Long productId) {

        return reviewRepository
                .findByProduct_ProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // ================= CREATE REVIEW =================
    @Override
    public ReviewResponseDTO createReview(
            Long productId,
            int rating,
            String content) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        boolean verified = orderItemRepository
                .existsByOrder_EmailAndProduct_ProductId(
                        user.getEmail(),
                        productId);

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(rating);
        review.setContent(content);
        review.setVerified(verified);
        review.setCreatedAt(LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);

        return mapToDTO(savedReview);
    }

    // ================= USER UPDATE REVIEW =================
    @Override
    public ReviewResponseDTO updateReview(
            Long reviewId,
            String content,
            int rating) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        if (!review.getUser().getEmail().equals(email)) {
            throw new RuntimeException("You are not allowed to edit this review");
        }

        review.setContent(content);
        review.setRating(rating);

        Review updated = reviewRepository.save(review);

        return mapToDTO(updated);
    }

    // ================= ADMIN REPLY =================
    @Override
    public ReviewResponseDTO replyReview(
            Long reviewId,
            String reply) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        review.setAdminReply(reply);
        review.setRepliedAt(LocalDateTime.now());

        Review updated = reviewRepository.save(review);

        return mapToDTO(updated);
    }

    // ================= ADMIN UPDATE REPLY =================
    @Override
    public ReviewResponseDTO updateAdminReply(
            Long reviewId,
            String reply) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        if (review.getAdminReply() == null) {
            throw new RuntimeException("No reply to update");
        }

        review.setAdminReply(reply);
        review.setRepliedAt(LocalDateTime.now());

        Review updated = reviewRepository.save(review);

        return mapToDTO(updated);
    }

    // ================= MAP DTO =================
    private ReviewResponseDTO mapToDTO(Review review) {

        ReviewResponseDTO dto = new ReviewResponseDTO();

        dto.setReviewId(review.getId());
        dto.setUserName(
                review.getUser().getFirstName() + " " +
                        review.getUser().getLastName());
        dto.setRating(review.getRating());
        dto.setContent(review.getContent());
        dto.setVerified(review.isVerified());
        dto.setCreatedAt(review.getCreatedAt());
        dto.setAdminReply(review.getAdminReply());
        dto.setRepliedAt(review.getRepliedAt());
        dto.setProductName(review.getProduct().getProductName());
        dto.setUserEmail(review.getUser().getEmail());
        List<String> imageUrls = new ArrayList<>();
        if (review.getImages() != null) {
            for (ReviewImage img : review.getImages()) {
                imageUrls.add("/api/reviews/image/" + img.getImageUrl());
            }
        }

        dto.setImageUrls(imageUrls);

        return dto;
    }

    @Override
    public List<String> uploadReviewImages(
            Long reviewId,
            List<MultipartFile> files)
            throws IOException {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        // 🔥 XÓA TRỰC TIẾP DB
        reviewImageRepository.deleteAllByReviewId(reviewId);

        List<String> fileNames = new ArrayList<>();

        for (MultipartFile file : files) {

            String fileName = fileService.uploadImage(path, file);

            ReviewImage image = new ReviewImage();
            image.setImageUrl(fileName);
            image.setReview(review);

            reviewImageRepository.save(image);

            fileNames.add(fileName);
        }

        return fileNames;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponseDTO> getAllReviews() {

        return reviewRepository
                .findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewResponseDTO getReviewById(Long reviewId) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        return mapToDTO(review);
    }
}