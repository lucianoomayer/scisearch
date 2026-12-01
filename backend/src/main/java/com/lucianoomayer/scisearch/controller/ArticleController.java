package com.lucianoomayer.scisearch.controller;

import com.lucianoomayer.scisearch.dto.ArticleResponseDTO;
import com.lucianoomayer.scisearch.infra.exception.InvalidSearchFilterException;
import com.lucianoomayer.scisearch.service.ArticleService;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@Validated
@RestController
@RequestMapping("api/articles")
@RequiredArgsConstructor
public class ArticleController {

    private final ArticleService articleService;

    @GetMapping
    public ResponseEntity<Flux<ArticleResponseDTO>> search(
            @RequestParam @NotBlank(message = "query must not be blank") String query,
            @RequestParam(required = false) Integer startYear,
            @RequestParam(required = false) Integer endYear) {

        if(startYear != null && endYear != null && startYear > endYear){
            throw new InvalidSearchFilterException("startYear cannot be greater than endYear");
        }

        return ResponseEntity.ok(articleService.searchArticles(query, startYear, endYear));
    }
}
