package com.lucianoomayer.scisearch.service;

import com.lucianoomayer.scisearch.dto.ArticleResponseDTO;
import lombok.extern.slf4j.Slf4j;
import com.lucianoomayer.scisearch.integration.crossRef.service.CrossRefService;
import com.lucianoomayer.scisearch.integration.pubmed.service.PubMedService;
import com.lucianoomayer.scisearch.model.Article;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Slf4j
@Service
@RequiredArgsConstructor
public class ArticleService {

    private final PubMedService pubMedService;
    private final CrossRefService crossRefService;

    public Flux<ArticleResponseDTO> searchArticles(String query, Integer minYear, Integer maxYear){
        Flux<Article> pubMed = pubMedService.fetchArticlesByQuery(query, minYear, maxYear)
                .onErrorResume(ex -> {
                    log.warn("PubMed fetch failed: {}", ex.getMessage());
                    return Flux.empty();
                });

        Flux<Article> crossRef = crossRefService.fetchArticlesByQuery(query, minYear, maxYear)
                .onErrorResume(ex -> {
                    log.warn("CrossRef fetch failed: {}", ex.getMessage());
                    return Flux.empty();
                });

        return Flux.merge(pubMed, crossRef).map(ArticleResponseDTO::from);
    }
}
