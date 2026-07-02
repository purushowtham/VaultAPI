package com.vaultapi.backend.ratelimit.exception;

public class QuotaExceededException
        extends RuntimeException {

    public QuotaExceededException(
            String message
    ) {

        super(message);

    }

}