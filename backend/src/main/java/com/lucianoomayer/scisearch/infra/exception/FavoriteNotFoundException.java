package com.lucianoomayer.scisearch.infra.exception;

import org.springframework.http.HttpStatus;

public class FavoriteNotFoundException extends BusinessException {
    public FavoriteNotFoundException() {
        super("FAVORITE_NOT_FOUND", "Favorite not found", HttpStatus.NOT_FOUND);
    }
}
