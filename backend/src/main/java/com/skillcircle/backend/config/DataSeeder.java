package com.skillcircle.backend.config;

import com.skillcircle.backend.entity.Category;
import com.skillcircle.backend.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedCategories(CategoryRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.saveAll(List.of(
                        new Category("Languages"),
                        new Category("Music"),
                        new Category("Technology"),
                        new Category("Academics"),
                        new Category("Arts & Crafts"),
                        new Category("Cooking"),
                        new Category("Fitness")
                ));
            }
        };
    }
}