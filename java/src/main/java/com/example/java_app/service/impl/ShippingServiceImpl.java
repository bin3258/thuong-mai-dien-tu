package com.example.java_app.service.impl;

import org.springframework.stereotype.Service;
import com.example.java_app.service.ShippingService;

@Service
public class ShippingServiceImpl implements ShippingService {

    @Override
    public double calculateShippingFee(Double distanceKm) {

        double ratePerKm = 5000;
        return distanceKm * ratePerKm;
    }
}