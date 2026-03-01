package com.example.java_app.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.example.java_app.payloads.AdminUpdateUserDTO;
import com.example.java_app.payloads.UserDTO;
import com.example.java_app.payloads.UserResponse;
import com.example.java_app.service.UserService;
import java.util.Map;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
@PreAuthorize("hasRole('ADMIN')")
@Validated
public class AdminUserController {

        @Autowired
        private UserService userService;

        /*
         * =====================================================
         * REACT ADMIN APIs (BẮT BUỘC)
         * =====================================================
         */

        // 🔥 React Admin LIST
        @GetMapping("/users")
        public ResponseEntity<UserResponse> getUsersForAdmin(
                        @RequestParam(defaultValue = "0") Integer page,
                        @RequestParam(defaultValue = "10") Integer perPage,
                        @RequestParam(defaultValue = "userId") String sortBy,
                        @RequestParam(defaultValue = "asc") String order) {

                return ResponseEntity.ok(
                                userService.getAllUsers(page, perPage, sortBy, order));
        }

        // 🔥 React Admin EDIT LOAD
        @GetMapping("/users/{userId}")
        public ResponseEntity<UserDTO> getUser(
                        @PathVariable Long userId) {

                return ResponseEntity.ok(
                                userService.getUserById(userId));
        }

        // 🔥 React Admin UPDATE (DTO RIÊNG CHO ADMIN)
        @PutMapping("/users/{userId}")
        public ResponseEntity<UserDTO> updateUser(@PathVariable Long userId, @RequestBody AdminUpdateUserDTO dto) {
                // Dòng này cực kỳ quan trọng để bắt bệnh
                System.out.println("DEBUG PAYLOAD: LastName=" + dto.getLastName() + ", Email=" + dto.getEmail());

                UserDTO updatedUser = userService.adminUpdateUser(userId, dto);
                return new ResponseEntity<>(updatedUser, HttpStatus.OK);
        }

        // 🔥 React Admin DELETE
        @DeleteMapping("/users/{userId}")
        public Map<String, Object> deleteUser(@PathVariable Long userId) {
                userService.deleteUser(userId);
                return Map.of(
                                "data", Map.of("id", userId));
        }

        /*
         * =====================================================
         * ADMIN BUSINESS APIs (OPTIONAL – RÕ NGHĨA)
         * =====================================================
         */

        // 🔧 Enable / Disable user
        @PutMapping("/admin/users/{userId}/status")
        public ResponseEntity<UserDTO> updateStatus(
                        @PathVariable Long userId,
                        @RequestParam boolean enabled) {

                return ResponseEntity.ok(
                                userService.updateUserStatus(userId, enabled));
        }

        // 🔧 Change role
        @PutMapping("/admin/users/{userId}/role")
        public ResponseEntity<UserDTO> updateRole(
                        @PathVariable Long userId,
                        @RequestParam String roleName) {

                return ResponseEntity.ok(
                                userService.updateUserRole(userId, roleName));
        }
}
