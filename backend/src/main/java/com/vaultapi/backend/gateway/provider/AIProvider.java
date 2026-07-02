package com.vaultapi.backend.gateway.provider;

public interface AIProvider {

    String chat(String apiKey, String prompt);

}