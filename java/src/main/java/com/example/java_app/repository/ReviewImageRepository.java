package com.example.java_app.repository;

import com.example.java_app.entity.ReviewImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface ReviewImageRepository extends JpaRepository<ReviewImage, Long> {
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM review_images WHERE review_id = :reviewId", nativeQuery = true)
    void deleteAllByReviewId(@Param("reviewId") Long reviewId);
}