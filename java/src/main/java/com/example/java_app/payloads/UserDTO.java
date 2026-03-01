package com.example.java_app.payloads;

import java.util.HashSet;
import java.util.Set;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

    private Long userId;

    @NotBlank(message = "First Name is required")
    @Size(min = 2, max = 20, message = "First Name must be between 2 and 20 characters long")
    @Pattern(
        regexp = "^[\\p{L} ]*$",
        message = "First Name must not contain numbers or special characters"
    )
    private String firstName;

    @NotBlank(message = "Last Name is required")
    @Size(min = 2, max = 20, message = "Last Name must be between 2 and 20 characters long")
    @Pattern(
        regexp = "^[\\p{L} ]*$",
        message = "Last Name must not contain numbers or special characters"
    )
    private String lastName;

    // ✅ VALIDATION CHỈ ĐẶT Ở DTO (KHÔNG ĐẶT Ở ENTITY)
    @NotBlank(message = "Mobile Number is required")
    @Pattern(
        regexp = "^\\d{10}$",
        message = "Mobile Number must be exactly 10 digits long"
    )
    private String mobileNumber;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters long")
    private String password;

    // USER không cần thao tác trực tiếp Role entity
    private Set<String> roles = new HashSet<>();

    private AddressDTO address;

}
