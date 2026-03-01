package com.example.java_app.service;

import com.example.java_app.entity.Category;
import com.example.java_app.payloads.CategoryDTO;
import com.example.java_app.payloads.CategoryResponse;

public interface CategoryService {

    CategoryDTO createCategory(Category category);

    CategoryResponse getCategories(
            Integer pageNumber,
            Integer pageSize,
            String sortBy,
            String sortOrder
    );

    CategoryDTO getCategoryById(Long categoryId);

    CategoryDTO updateCategory(Category category, Long categoryId);

    String deleteCategory(Long categoryId);
}
