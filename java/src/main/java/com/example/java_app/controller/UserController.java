package com.example.java_app.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.java_app.config.AppConstants;
import com.example.java_app.payloads.UserDTO;
import com.example.java_app.payloads.UserResponse;
import com.example.java_app.service.UserService;
import org.springframework.security.core.Authentication;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
public class UserController {

        @Autowired
        private UserService userService;

        @GetMapping("/public/users/{userId}")
        public ResponseEntity<UserDTO> getUser(@PathVariable Long userId) {

                UserDTO user = userService.getUserById(userId);

                return new ResponseEntity<>(user, HttpStatus.FOUND);
        }

        @PutMapping("/public/users/{userId}")
        public ResponseEntity<UserDTO> updateUser(
                        @RequestBody UserDTO userDTO,
                        @PathVariable Long userId) {

                UserDTO updatedUser = userService.updateUser(userId, userDTO);

                return new ResponseEntity<>(updatedUser, HttpStatus.OK);
        }


        @GetMapping("/users/me")
        public ResponseEntity<UserDTO> getMyProfile(Authentication authentication) {

                // Email lấy từ JWT (subject)
                String email = authentication.getName();

                UserDTO user = userService.getUserByEmail(email);

                return ResponseEntity.ok(user);
        }

}
