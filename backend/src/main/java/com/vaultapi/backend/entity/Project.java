package com.vaultapi.backend.entity;

import com.vaultapi.backend.entity.base.BaseEntity;
import jakarta.persistence.*;

import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "projects")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Project extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)

    @JoinColumn(
            name = "owner_id",
            nullable = false
    )

    private User owner;

    @OneToMany(

            mappedBy = "project",

            cascade = CascadeType.ALL,

            orphanRemoval = true

    )

    @Builder.Default
    private List<ProviderKey> providerKeys =
            new ArrayList<>();

}