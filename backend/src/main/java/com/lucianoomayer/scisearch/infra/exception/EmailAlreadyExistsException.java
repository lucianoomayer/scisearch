package com.lucianoomayer.scisearch.infra.exception;

import org.springframework.http.HttpStatus;

public class EmailAlreadyExistsException extends BusinessException {
    public EmailAlreadyExistsException() {
        super("EMAIL_ALREADY_EXISTS", "Email already registered", HttpStatus.CONFLICT);
    }
}
