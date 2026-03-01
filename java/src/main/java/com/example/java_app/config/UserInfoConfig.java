package com.example.java_app.config;

import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.example.java_app.entity.User;


public class UserInfoConfig implements UserDetails {

    private static final long serialVersionUID = 1L;

    private final String email;
    private final String password;
    private final List<GrantedAuthority> authorities;

public UserInfoConfig(User user) {
    this.email = user.getEmail();
    this.password = user.getPassword();

    System.out.println("ROLES = " + user.getRoles());

    this.authorities = user.getRoles()
        .stream()
        .map(role -> new SimpleGrantedAuthority(
            "ROLE_" + role.getRoleName().toUpperCase()
        ))
        .collect(Collectors.toList());

    System.out.println("AUTHORITIES = " + authorities);
}
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return true; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return true; }
}

