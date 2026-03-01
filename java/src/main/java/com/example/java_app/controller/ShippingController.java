package com.example.java_app.controller;

import com.example.java_app.payloads.ReviewResponseDTO;
import com.example.java_app.service.ShippingService;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/public/shipping")
@RequiredArgsConstructor
public class ShippingController {

    private final ShippingService shippingService;

    @PostMapping("/calculate")
    public Map<String, Object> calculateShipping(
            @RequestBody Map<String, String> body) {

        String city = body.get("shippingCity");

        double distanceKm = estimateDistance(city);

        double shippingFee = shippingService.calculateShippingFee(distanceKm);

        Map<String, Object> response = new HashMap<>();
        response.put("distanceKm", distanceKm);
        response.put("shippingFee", shippingFee);

        return response;
    }

    // 🔥 Tạm thời giả lập khoảng cách theo thành phố
    private double estimateDistance(String city) {

        if (city == null)
            return 10;

        city = city.toLowerCase();

        if (city.contains("hồ chí minh") || city.contains("hcm")) {
            return 3;
        }

        if (city.contains("hà nội")) {
            return 8;
        }

        return 12;
    }

   
}