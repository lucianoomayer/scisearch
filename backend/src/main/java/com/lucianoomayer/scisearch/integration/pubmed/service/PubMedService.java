package com.lucianoomayer.scisearch.integration.pubmed.service;

import com.lucianoomayer.scisearch.integration.pubmed.dto.PubMedArticleDTO;
import com.lucianoomayer.scisearch.integration.pubmed.dto.PmidSearchResultDTO;
import com.lucianoomayer.scisearch.integration.pubmed.dto.MetaDataResultDTO;
import com.lucianoomayer.scisearch.model.Article;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

@Service
public class PubMedService {

    private final WebClient webClient;

    @Value("${pubmed.api.key}")
    private String apiKey;

    public PubMedService(@Qualifier("pubMedWebClient") WebClient webClient) {
        this.webClient = webClient;
    }

    public Flux<Article> fetchArticlesByQuery(String term, Integer minYear, Integer maxYear) {
        boolean hasYearFilter = minYear != null || maxYear != null;

        return searchPmids(term, minYear, maxYear)
                .buffer(200)
                .delayElements(Duration.ofMillis(200))
                .flatMap(this::fetchMetaData, 2)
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

    private Flux<String> searchPmids(String term, Integer minYear, Integer maxYear) {
        String encodedTerm = URLEncoder.encode(term, StandardCharsets.UTF_8);

        StringBuilder searchUri = new StringBuilder(String.format(
                "esearch.fcgi?db=pubmed&retmode=json&retmax=100&term=%s&api_key=%s",
                encodedTerm,
                apiKey
        ));

        if (minYear != null || maxYear != null) {
            searchUri.append("&datetype=pdat");
            searchUri.append("&mindate=").append(minYear != null ? minYear : 1900);
            searchUri.append("&maxdate=").append(maxYear != null ? maxYear : LocalDate.now().getYear());
        }

        String baseUri = searchUri.toString();

        Mono<PmidSearchResultDTO> firstCall = webClient.get()
                .uri(baseUri + "&retstart=0")
                .retrieve()
                .bodyToMono(PmidSearchResultDTO.class);

        return firstCall.flatMapMany(result -> {
            List<String> firstPagePmids = result.searchResult().pmid();
            int total = result.searchResult().count();
            int pages = (int) Math.ceil(total / 100.0);
            int maxPages = Math.min(pages, 5);

            Flux<String> firstPage = Flux.fromIterable(firstPagePmids);

            if (maxPages <= 1) return firstPage;

            Flux<String> remainingPages = Flux.range(1, maxPages - 1)
                    .flatMap(page -> webClient.get()
                            .uri(baseUri + "&retstart=" + (page * 100))
                            .retrieve()
                            .bodyToMono(PmidSearchResultDTO.class)
                            .map(r -> r.searchResult().pmid())
                    )
                    .flatMapIterable(list -> list);

            return Flux.concat(firstPage, remainingPages);
        });
    }

    private Flux<PubMedArticleDTO> fetchMetaData(List<String> pmid){
        if (pmid.isEmpty()) return Flux.empty();

        String pmids = String.join(",", pmid);
        String fetchUri = String.format(
                "esummary.fcgi?db=pubmed&id=%s&retmode=json&api_key=%s",
                pmids,
                apiKey
        );

        return webClient.get()
                .uri(fetchUri)
                .retrieve()
                .bodyToMono(MetaDataResultDTO.class)
                .flatMapMany(metaData -> Flux.fromIterable(metaData.getResult().getArticlesList()));
    }

    private Article mapToArticle(PubMedArticleDTO dto){
        Article article = new Article();

        article.setTitle(dto.title() != null && !dto.title().isEmpty()
                ? dto.title()
                : null);

        article.setExternalId(dto.pmid());
        article.setUrl(dto.getPubMedUrl());

        article.setAuthors(
                dto.authors() != null
                        ? dto.authors().stream().map(PubMedArticleDTO.AuthorDTO::name).toList()
                        : List.of()
        );

        Integer year = null;
        if (dto.pubDate() != null && dto.pubDate().length() >= 4) {
            try { year = Integer.parseInt(dto.pubDate().substring(0, 4)); } catch (NumberFormatException ignored) {}
        }
        if (year == null && dto.epubDate() != null && dto.epubDate().length() >= 4) {
            try { year = Integer.parseInt(dto.epubDate().substring(0, 4)); } catch (NumberFormatException ignored) {}
        }
        article.setPublicationYear(year);

        article.setSource("PubMed");

        return article;
    }
}
