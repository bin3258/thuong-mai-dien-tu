package com.example.java_app.payloads;

public class AdminUpdateUserDTO {
    private String firstName;
    private String lastName;
    private String email;
    private boolean enabled; // Sử dụng kiểu boolean nguyên thủy
    private String role;

    public AdminUpdateUserDTO() {} // Constructor mặc định bắt buộc

    // Các Getter/Setter chuẩn
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    
    // Phương thức isEnabled() phải nằm TRONG file này
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
}