package com.example.java_app.controller;

import java.util.Collections;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.java_app.exceptions.UserNotFoundException;
import com.example.java_app.payloads.ForgotPasswordRequest;
import com.example.java_app.payloads.LoginCredentials;
import com.example.java_app.payloads.UserDTO;
import com.example.java_app.security.JWTUtil;
import com.example.java_app.service.UserService;
import com.example.java_app.service.impl.UserDetailsServiceImpl;

import jakarta.validation.Valid;

@RestController
@CrossOrigin("*")
@RequestMapping("/api")
public class AuthController {

        @Autowired
        private UserService userService;

        @Autowired
        private JWTUtil jwtUtil;

        @Autowired
        private AuthenticationManager authenticationManager;

        @Autowired
        private UserDetailsServiceImpl userDetailsService;

        /**
         * ✅ REGISTER – PUBLIC
         */
        @PostMapping("/public/register")
        public ResponseEntity<Map<String, Object>> registerHandler(
                        @Valid @RequestBody UserDTO user)
                        throws UserNotFoundException {

                UserDTO userDTO = userService.registerUser(user);

                String token = jwtUtil.generateToken(userDTO.getEmail());

                return new ResponseEntity<>(
                                Collections.singletonMap("jwt-token", token),
                                HttpStatus.CREATED);
        }

        /**
         * ✅ LOGIN – PUBLIC
         */
        @PostMapping("/login")
        public ResponseEntity<Map<String, Object>> loginHandler(
                        @Valid @RequestBody LoginCredentials credentials) {

                UsernamePasswordAuthenticationToken authCredentials = new UsernamePasswordAuthenticationToken(
                                credentials.getEmail(),
                                credentials.getPassword());

                authenticationManager.authenticate(authCredentials);

                String token = jwtUtil.generateToken(credentials.getEmail());

                return ResponseEntity.ok(
                                Collections.singletonMap("jwt-token", token));
        }

        @PostMapping("/public/forgot-password")
        public ResponseEntity<Map<String, String>> forgotPassword(
                        @Valid @RequestBody ForgotPasswordRequest request) {

                String result = userService.forgotPassword(request.getEmail());

                return ResponseEntity.ok(
                                Map.of("message", result));
        }

        @PostMapping("/admin/login")
        public ResponseEntity<Map<String, Object>> loginAdmin(
                        @Valid @RequestBody LoginCredentials credentials) {

                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                credentials.getEmail(),
                                                credentials.getPassword()));

                UserDetails userDetails = userDetailsService.loadUserByUsername(credentials.getEmail());

                // 🔥 CHECK ROLE ADMIN
                boolean isAdmin = userDetails.getAuthorities()
                                .stream()
                                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

                if (!isAdmin) {
                        return ResponseEntity
                                        .status(HttpStatus.FORBIDDEN)
                                        .body(Map.of(
                                                        "message", "Tài khoản này không phải quản trị viên"));
                }

                String token = jwtUtil.generateToken(userDetails);

                return ResponseEntity.ok(
                                Map.of("jwt-token", token));
        }

}
