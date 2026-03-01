package com.example.java_app.service.impl;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import com.example.java_app.entity.Category;
import com.example.java_app.entity.Product;
import com.example.java_app.exceptions.ResourceNotFoundException;
import com.example.java_app.payloads.CategoryDTO;
import com.example.java_app.payloads.CategoryResponse;
import com.example.java_app.repository.CategoryRepo;
import com.example.java_app.service.CategoryService;
import com.example.java_app.service.ProductService;

import jakarta.transaction.Transactional;

@Transactional
@Service
public class CategoryServiceImpl implements CategoryService {

    @Autowired
    private CategoryRepo categoryRepo;

    @Autowired
    private ProductService productService;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public CategoryDTO createCategory(Category category) {

        Category savedCategory =
                categoryRepo.save(category);

        return modelMapper.map(savedCategory, CategoryDTO.class);
    }

    @Override
    public CategoryResponse getCategories(
            Integer pageNumber,
            Integer pageSize,
            String sortBy,
            String sortOrder) {

        Sort sortByAndOrder =
                sortOrder.equalsIgnoreCase("asc")
                        ? Sort.by(sortBy).ascending()
                        : Sort.by(sortBy).descending();

        Pageable pageDetails =
                PageRequest.of(pageNumber, pageSize, sortByAndOrder);

        Page<Category> pageCategories =
                categoryRepo.findAll(pageDetails);

        List<Category> categories =
                pageCategories.getContent();

        List<CategoryDTO> categoryDTOs =
                categories.stream()
                        .map(category ->
                                modelMapper.map(category, CategoryDTO.class))
                        .collect(Collectors.toList());

        CategoryResponse categoryResponse =
                new CategoryResponse();

        categoryResponse.setContent(categoryDTOs);
        categoryResponse.setPageNumber(pageCategories.getNumber());
        categoryResponse.setPageSize(pageCategories.getSize());
        categoryResponse.setTotalElements(pageCategories.getTotalElements());
        categoryResponse.setTotalPages(pageCategories.getTotalPages());
        categoryResponse.setLastPage(pageCategories.isLast());

        return categoryResponse;
    }

    @Override
    public CategoryDTO getCategoryById(Long categoryId) {

        Optional<Category> categoryOptional =
                categoryRepo.findById(categoryId);

        if (categoryOptional.isPresent()) {
            return modelMapper.map(
                    categoryOptional.get(),
                    CategoryDTO.class);
        } else {
            throw new ResourceNotFoundException(
                    "Category", "categoryId", categoryId);
        }
    }

    @Override
    public CategoryDTO updateCategory(
            Category category,
            Long categoryId) {

        Category savedCategory =
                categoryRepo.findById(categoryId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category",
                                        "categoryId",
                                        categoryId));

        category.setCategoryId(categoryId);
        savedCategory = categoryRepo.save(category);

        return modelMapper.map(savedCategory, CategoryDTO.class);
    }

    @Override
    public String deleteCategory(Long categoryId) {

        Category category =
                categoryRepo.findById(categoryId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category",
                                        "categoryId",
                                        categoryId));

        List<Product> products =
                category.getProducts();

        products.forEach(product ->
                productService.deleteProduct(
                        product.getProductId())
        );

        categoryRepo.delete(category);

        return "Category with categoryId: "
                + categoryId
                + " deleted successfully !!!";
    }
}
