package com.vaultapi.backend.ratelimit.service;

import com.vaultapi.backend.apikey.entity.ApiKey;
import com.vaultapi.backend.apikey.repository.ApiKeyRepository;
import com.vaultapi.backend.ratelimit.exception.QuotaExceededException;
import io.github.bucket4j.*;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class RateLimitService {

    private final ApiKeyRepository repository;

    private final Map<String, Bucket> buckets =
            new ConcurrentHashMap<>();


    public void consume(
            String apiKey
    ) {

        Bucket bucket = buckets.computeIfAbsent(

                apiKey,

                this::createBucket

        );

        if(

                !bucket.tryConsume(

                        1

                )

        ) {

            throw new QuotaExceededException(

                    "Rate limit exceeded"

            );

        }

    }


    private Bucket createBucket(
            String key
    ) {

        Bandwidth limit =

                Bandwidth.builder()

                        .capacity(

                                60

                        )

                        .refillGreedy(

                                60,

                                Duration.ofMinutes(

                                        1

                                )

                        )

                        .build();

        return Bucket.builder()

                .addLimit(

                        limit

                )

                .build();

    }


    public void validate(
            ApiKey apiKey
    ) {

        resetIfNeeded(

                apiKey

        );

        if(

                apiKey.getRequestsToday()

                        >=

                        apiKey.getDailyLimit()

        ){

            throw new QuotaExceededException(

                    "Daily quota exceeded"

            );

        }

        if(

                apiKey.getRequestsMonth()

                        >=

                        apiKey.getMonthlyLimit()

        ){

            throw new QuotaExceededException(

                    "Monthly quota exceeded"

            );

        }

    }


    public void increment(
            ApiKey apiKey
    ) {

        apiKey.setRequestsToday(

                apiKey.getRequestsToday()

                        + 1

        );

        apiKey.setRequestsMonth(

                apiKey.getRequestsMonth()

                        + 1

        );

        repository.save(

                apiKey

        );

    }


    private void resetIfNeeded(
            ApiKey apiKey
    ) {

        if(

                apiKey.getResetDate()

                        == null

        ){

            apiKey.setResetDate(

                    LocalDate.now()

            );

        }

        if(

                !apiKey.getResetDate()

                        .equals(

                                LocalDate.now()

                        )

        ){

            apiKey.setRequestsToday(

                    0

            );

            apiKey.setResetDate(

                    LocalDate.now()

            );

            repository.save(

                    apiKey

            );

        }

    }

}