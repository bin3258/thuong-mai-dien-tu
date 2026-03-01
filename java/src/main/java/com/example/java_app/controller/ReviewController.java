package com.example.java_app.controller;

import com.example.java_app.payloads.ReviewResponseDTO;
import com.example.java_app.service.FileService;
import com.example.java_app.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

        private final ReviewService reviewService;
        private final FileService fileService;

        // 🔥 Lấy đúng path từ application.properties
        @Value("${project.image}")
        private String path;

        /*
         * =====================================================
         * GET REVIEWS BY PRODUCT
         * =====================================================
         */
        @GetMapping("/product/{productId}")
        public ResponseEntity<List<ReviewResponseDTO>> getByProduct(
                        @PathVariable Long productId) {

                return ResponseEntity.ok(
                                reviewService.getReviewsByProduct(productId));
        }

        /*
         * =====================================================
         * CREATE REVIEW (USER)
         * =====================================================
         */
        @PostMapping
        @PreAuthorize("hasRole('USER')")
        public ResponseEntity<ReviewResponseDTO> createReview(
                        @RequestParam Long productId,
                        @RequestParam int rating,
                        @RequestParam String content) {

                return ResponseEntity.ok(
                                reviewService.createReview(
                                                productId,
                                                rating,
                                                content));
        }

        /*
         * =====================================================
         * GET REVIEW IMAGE (PUBLIC)
         * =====================================================
         */
        @GetMapping("/image/{fileName}")
        public ResponseEntity<InputStreamResource> getReviewImage(
                        @PathVariable String fileName) throws IOException {

                InputStream inputStream = fileService.getResource(path, fileName);

                // 🔥 Detect media type tự động
                MediaType mediaType;

                if (fileName.endsWith(".png")) {
                        mediaType = MediaType.IMAGE_PNG;
                } else if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
                        mediaType = MediaType.IMAGE_JPEG;
                } else {
                        mediaType = MediaType.APPLICATION_OCTET_STREAM;
                }

                return ResponseEntity.ok()
                                .contentType(mediaType)
                                .body(new InputStreamResource(inputStream));
        }

        /*
         * =====================================================
         * UPLOAD REVIEW IMAGES
         * =====================================================
         */
        @PostMapping("/{reviewId}/images")
        @PreAuthorize("hasRole('USER')")
        public ResponseEntity<List<String>> uploadReviewImages(
                        @PathVariable Long reviewId,
                        @RequestParam("files") List<MultipartFile> files)
                        throws IOException {

                return ResponseEntity.ok(
                                reviewService.uploadReviewImages(reviewId, files));
        }

        /*
         * =====================================================
         * ADMIN REPLY REVIEW
         * =====================================================
         */
        @PutMapping("/admin/{reviewId}")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<ReviewResponseDTO> updateAdminReply(
                        @PathVariable Long reviewId,
                        @RequestBody Map<String, String> body) {

                String reply = body.get("adminReply");

                return ResponseEntity.ok(
                                reviewService.replyReview(reviewId, reply));
        }

        /*
         * =====================================================
         * UPDATE REVIEW (USER)
         * =====================================================
         */
        @PutMapping("/{reviewId}")
        @PreAuthorize("hasRole('USER')")
        public ResponseEntity<ReviewResponseDTO> updateReview(
                        @PathVariable Long reviewId,
                        @RequestBody Map<String, Object> body) {

                String content = (String) body.get("content");
                int rating = (int) body.get("rating");

                return ResponseEntity.ok(
                                reviewService.updateReview(reviewId, content, rating));
        }

        @GetMapping("/admin")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<List<ReviewResponseDTO>> getAllReviews() {

                return ResponseEntity.ok(
                                reviewService.getAllReviews());
        }

        @GetMapping("/admin/{reviewId}")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<ReviewResponseDTO> getReviewById(
                        @PathVariable Long reviewId) {

                return ResponseEntity.ok(
                                reviewService.getReviewById(reviewId));
        }
}