package com.vaultapi.backend.analytics.entity;

import com.vaultapi.backend.entity.Project;
import com.vaultapi.backend.entity.Provider;
import com.vaultapi.backend.entity.User;
import com.vaultapi.backend.entity.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;
@Entity
@Table(name = "usage_logs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsageLog extends BaseEntity {

    @ManyToOne
    private User user;

    @ManyToOne
    private Project project;

    @Enumerated(EnumType.STRING)
    private Provider provider;

    private Integer promptTokens;

    private Integer completionTokens;

    private Integer totalTokens;

    private Double estimatedCost;

}