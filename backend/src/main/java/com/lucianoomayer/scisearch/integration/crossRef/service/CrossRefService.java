package com.lucianoomayer.scisearch.integration.crossRef.service;

import com.lucianoomayer.scisearch.integration.crossRef.dto.CrossRefResponseDTO;
import com.lucianoomayer.scisearch.integration.crossRef.dto.CrossRefArticleDTO;
import com.lucianoomayer.scisearch.model.Article;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Slf4j
@Service
public class CrossRefService {

    private final WebClient webClient;

    public CrossRefService(@Qualifier("crossRefWebClient") WebClient webClient){
        this.webClient = webClient;
    }

    private static final int ROWS_PER_PAGE = 100;
    private static final int MAX_PAGES = 5;

    public Flux<Article> fetchArticlesByQuery(String term, Integer minYear, Integer maxYear){
        boolean hasYearFilter = minYear != null || maxYear != null;
        String encodedTerm = URLEncoder.encode(term, StandardCharsets.UTF_8);

        StringBuilder filter = new StringBuilder("type:journal-article");
        if (minYear != null) filter.append(",from-pub-date:").append(minYear);
        if (maxYear != null) filter.append(",until-pub-date:").append(maxYear);

        String baseUri = String.format("?query=%s&rows=%d&filter=%s",
                encodedTerm, ROWS_PER_PAGE, filter);

        return fetchPage(baseUri, 0)
                .expand(page -> {
                    int fetched = page.message().items().size();
                    int nextOffset = page.offset + fetched;
                    int total = page.message().totalResults();
                    if (fetched < ROWS_PER_PAGE || nextOffset >= total || page.pageNum + 1 >= MAX_PAGES) {
                        return Mono.empty();
                    }
                    return fetchPage(baseUri, nextOffset);
                })
                .flatMap(page -> Flux.fromIterable(page.message().items()))
                .filter(dto -> dto.getTitle() != null && !dto.getTitle().isEmpty())
                .map(this::mapToArticle)
                .filter(article -> article.getTitle() != null)
                .filter(article -> {
                    if (!hasYearFilter) return true;
                    if (article.getPublicationYear() == null) return false;
                    int year = article.getPublicationYear();
                    return (minYear == null || year >= minYear) &&
                            (maxYear == null || year <= maxYear);
                });
    }

    private Mono<PageResult> fetchPage(String baseUri, int offset) {
        int pageNum = offset / ROWS_PER_PAGE;
        return webClient.get()
                .uri(baseUri + "&offset=" + offset)
                .retrieve()
                .bodyToMono(CrossRefResponseDTO.class)
                .map(dto -> new PageResult(dto.message(), offset, pageNum));
    }

    private record PageResult(CrossRefResponseDTO.Message message, int offset, int pageNum) {}

    private Article mapToArticle(CrossRefArticleDTO dto){
        Article article = new Article();

        article.setTitle(dto.getTitle() != null && !dto.getTitle().isEmpty()
                ? dto.getTitle().get(0)
                : null);

        article.setExternalId(dto.getArticleId());
        article.setUrl(dto.getUrl());

        article.setAuthors(
                dto.getAuthor() != null
                        ? dto.getAuthor().stream().map(CrossRefArticleDTO.Author::getFullName).toList()
                        : List.of()
        );

        Integer year = null;
        if (dto.getPublishedOnline() != null) {
            year = dto.getPublishedOnline().extractYear();
        } else if (dto.getPublishedPrint() != null) {
            year = dto.getPublishedPrint().extractYear();
        }
        article.setPublicationYear(year);

        article.setSource("CrossRef");

        return article;
    }
}
