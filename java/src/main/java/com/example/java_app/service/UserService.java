package com.example.java_app.service;

import com.example.java_app.payloads.AdminUpdateUserDTO;
import com.example.java_app.payloads.UserDTO;
import com.example.java_app.payloads.UserResponse;

public interface UserService {

    // ================= USER =================

    UserDTO registerUser(UserDTO userDTO);

    UserDTO getUserById(Long userId);

    UserDTO getUserByEmail(String email);

    UserDTO updateUser(Long userId, UserDTO userDTO);

    String deleteUser(Long userId);

    String forgotPassword(String email);

    // ================= ADMIN =================

    UserResponse getAllUsers(
            Integer pageNumber,
            Integer pageSize,
            String sortBy,
            String sortOrder);

    UserDTO updateUserStatus(Long userId, boolean enabled);

    UserDTO adminUpdateUser(Long userId, AdminUpdateUserDTO dto);

    UserDTO updateUserRole(Long userId, String roleName);
}
