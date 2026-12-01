package com.lucianoomayer.scisearch.infra.exception;

import org.springframework.http.HttpStatus;

public class DuplicateFavoriteException extends BusinessException {
    public DuplicateFavoriteException() {
        super("DUPLICATE_FAVORITE", "Article already favorited", HttpStatus.CONFLICT);
    }
}
