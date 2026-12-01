package com.lucianoomayer.scisearch.dto;

import com.lucianoomayer.scisearch.model.Article;
import java.util.List;

public record ArticleResponseDTO(
        String externalId,
        String title,
        String url,
        List<String> authors,
        Integer publicationYear,
        String source
) {
    public static ArticleResponseDTO from(Article article) {
        return new ArticleResponseDTO(
                article.getExternalId(),
                article.getTitle(),
                article.getUrl(),
                article.getAuthors(),
                article.getPublicationYear(),
                article.getSource()
        );
    }
}
