package com.vaultapi.backend.apikey.repository;

import com.vaultapi.backend.apikey.entity.ApiKey;
import com.vaultapi.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ApiKeyRepository
        extends JpaRepository<ApiKey, UUID> {

    Optional<ApiKey>

    findByKeyValue(

            String key

    );

    List<ApiKey>

    findByUser(

            User user

    );

}