package com.lucianoomayer.scisearch.infra.exception;

import org.springframework.http.HttpStatus;

public class InvalidSearchFilterException extends BusinessException {
    public InvalidSearchFilterException(String message) {
        super("INVALID_SEARCH_FILTER", message, HttpStatus.BAD_REQUEST);
    }
}
