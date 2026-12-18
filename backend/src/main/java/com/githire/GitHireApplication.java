package com.githire;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class GitHireApplication {

    public static void main(String[] args) {
        SpringApplication.run(GitHireApplication.class, args);
    }
}
