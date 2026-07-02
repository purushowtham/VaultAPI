package com.vaultapi.backend.service;

import com.vaultapi.backend.entity.User;
import lombok.RequiredArgsConstructor;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserService userService;

    public User getCurrentUser(){

        String email =

                SecurityContextHolder

                        .getContext()

                        .getAuthentication()

                        .getName();

        return userService.getByEmail(email);

    }

}