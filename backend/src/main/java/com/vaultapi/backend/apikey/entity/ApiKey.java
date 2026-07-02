package com.vaultapi.backend.apikey.entity;

import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.entity.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "api_keys")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiKey extends BaseEntity {

    @ManyToOne
    private User user;

    @ManyToOne
    private Project project;

    @Column(
            nullable = false,
            unique = true
    )
    private String keyValue;

    private Boolean active;

    @Column(nullable = false)
    @Builder.Default
    private Integer dailyLimit = 1000;

    @Column(nullable = false)
    @Builder.Default
    private Integer monthlyLimit = 30000;

    @Column(nullable = false)
    @Builder.Default
    private Integer requestsToday = 0;

    @Column(nullable = false)
    @Builder.Default
    private Integer requestsMonth = 0;

    private LocalDate resetDate;

}