package com.vaultapi.backend.entity;

import com.vaultapi.backend.entity.base.BaseEntity;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(
    name = "provider_keys",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_provider_keys_project_provider",
        columnNames = {"project_id", "provider"}
    )
)

@Getter
@Setter

@Builder

@NoArgsConstructor

@AllArgsConstructor

public class ProviderKey extends BaseEntity {

    @Enumerated(EnumType.STRING)

    @Column(nullable = false)

    private Provider provider;

    @Column(nullable = false, length = 5000)

    private String encryptedKey;

    @Column(nullable = false)

    private String maskedKey;

    @ManyToOne(fetch = FetchType.LAZY)

    @JoinColumn(

            name = "project_id",

            nullable = false

    )

    private Project project;

}