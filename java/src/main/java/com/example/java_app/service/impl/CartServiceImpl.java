package com.example.java_app.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.java_app.entity.Cart;
import com.example.java_app.entity.CartItem;
import com.example.java_app.entity.Product;
import com.example.java_app.entity.User;
import com.example.java_app.exceptions.APIException;
import com.example.java_app.exceptions.ResourceNotFoundException;
import com.example.java_app.payloads.AdminCartDTO;
import com.example.java_app.payloads.AdminCartItemDTO;
import com.example.java_app.payloads.CartDTO;
import com.example.java_app.payloads.ProductDTO;
import com.example.java_app.repository.CartItemRepo;
import com.example.java_app.repository.CartRepo;
import com.example.java_app.repository.ProductRepo;
import com.example.java_app.repository.UserRepo;
import com.example.java_app.service.CartService;

import jakarta.transaction.Transactional;

@Transactional
@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepo cartRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CartItemRepo cartItemRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private ModelMapper modelMapper;

    // =================================================
    // LẤY GIỎ HÀNG (JWT - /cart/me)
    // =================================================
    @Override
    public CartDTO getCartByUserEmail(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Cart cart = cartRepo.findByUser(user)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    newCart.setTotalPrice(0.0);
                    return cartRepo.save(newCart);
                });

        return buildCartDTO(cart);
    }

    // =================================================
    // THÊM SẢN PHẨM VÀO GIỎ
    // =================================================
    @Override
    public CartDTO addProductToCart(Long cartId, Long productId, Integer quantity) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

        if (product.getQuantity() < quantity) {
            throw new APIException("Sản phẩm trong kho không đủ!");
        }

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);

        if (cartItem != null) {
            int newQty = cartItem.getQuantity() + quantity;
            product.setQuantity(product.getQuantity() - quantity);
            cartItem.setQuantity(newQty);
            cart.setTotalPrice(cart.getTotalPrice() + (cartItem.getProductPrice() * quantity));
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(quantity);
            newItem.setDiscount(product.getDiscount());
            newItem.setProductPrice(product.getSpecialPrice());

            product.setQuantity(product.getQuantity() - quantity);
            cart.setTotalPrice(cart.getTotalPrice() + (product.getSpecialPrice() * quantity));
            cartItemRepo.save(newItem);
        }

        cartRepo.save(cart);
        return buildCartDTO(cart);
    }

    // =================================================
    // CẬP NHẬT SỐ LƯỢNG (DÙNG CHO TĂNG/GIẢM TRÊN APP)
    // =================================================
    @Override
    public CartDTO updateProductQuantityByEmail(String email, Long productId, Integer quantity) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Cart cart = cartRepo.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "user", user.getUserId()));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cart.getCartId(), productId);

        if (cartItem == null) {
            throw new ResourceNotFoundException("Product", "productId", productId);
        }

        Product product = cartItem.getProduct();
        int quantityDiff = quantity - cartItem.getQuantity();

        if (product.getQuantity() < quantityDiff) {
            throw new APIException("Sản phẩm trong kho không đủ!");
        }

        product.setQuantity(product.getQuantity() - quantityDiff);
        double priceDifference = cartItem.getProductPrice() * quantityDiff;
        cart.setTotalPrice(cart.getTotalPrice() + priceDifference);

        cartItem.setQuantity(quantity);
        cartItemRepo.save(cartItem);
        cartRepo.save(cart);

        return buildCartDTO(cart);
    }

    // =================================================
    // XÓA 1 SẢN PHẨM KHỎI GIỎ HÀNG (JWT)
    // =================================================
    @Override
    public void deleteProductFromUserCart(String email, Long productId) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Cart cart = cartRepo.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "user", user.getUserId()));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cart.getCartId(), productId);

        if (cartItem != null) {
            // 1. Trả lại hàng vào kho
            Product product = cartItem.getProduct();
            product.setQuantity(product.getQuantity() + cartItem.getQuantity());

            // 2. Trừ tiền tổng của giỏ hàng
            double itemTotal = cartItem.getProductPrice() * cartItem.getQuantity();
            cart.setTotalPrice(Math.max(0, cart.getTotalPrice() - itemTotal));

            // 3. Xóa bản ghi trong cart_items bằng Repo đã sửa có @Modifying
            cartItemRepo.deleteCartItemByProductIdAndCartId(productId, cart.getCartId());

            // 4. Lưu lại cập nhật của Cart và Product
            cartRepo.save(cart);
            productRepo.save(product);
        }
    }

    // =================================================
    // XÓA SẠCH GIỎ HÀNG (CLEAR CART)
    // =================================================
    @Override
    public void clearCartByEmail(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Cart cart = cartRepo.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "user", user.getUserId()));

        // Trả lại toàn bộ hàng vào kho trước khi xóa
        for (CartItem ci : cart.getCartItems()) {
            Product p = ci.getProduct();
            p.setQuantity(p.getQuantity() + ci.getQuantity());
            productRepo.save(p);
        }

        cartItemRepo.deleteAllItemsByCartId(cart.getCartId());

        cart.setTotalPrice(0.0);
        cartRepo.save(cart);
    }

    // =================================================
    // CÁC HÀM CŨ VÀ HELPER (ADMIN / DTO)
    // =================================================
    @Override
    public List<CartDTO> getAllCarts() {
        List<Cart> carts = cartRepo.findAll();
        if (carts.isEmpty())
            throw new APIException("No cart exists");
        return carts.stream().map(this::buildCartDTO).collect(Collectors.toList());
    }

    @Override
    public CartDTO getCart(String emailId, Long cartId) {
        return getCartByUserEmail(emailId); // Reuse logic
    }

    @Override
    public void clearCartOfCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        clearCartByEmail(email);
    }

    @Override
    public CartDTO updateProductQuantityInCart(Long cartId, Long productId, Integer quantity) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));
        return updateProductQuantityByEmail(cart.getUser().getEmail(), productId, quantity);
    }

    @Override
    public String deleteProductFromCart(Long cartId, Long productId) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));
        deleteProductFromUserCart(cart.getUser().getEmail(), productId);
        return "Product removed from cart";
    }

    @Override
    public void updateProductInCarts(Long cartId, Long productId) {
        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);
        if (cartItem == null)
            return;

        Product product = cartItem.getProduct();
        double oldTotal = cartItem.getProductPrice() * cartItem.getQuantity();
        cartItem.setProductPrice(product.getSpecialPrice());

        Cart cart = cartItem.getCart();
        cart.setTotalPrice(cart.getTotalPrice() - oldTotal + (cartItem.getProductPrice() * cartItem.getQuantity()));
        cartItemRepo.save(cartItem);
    }

    private CartDTO buildCartDTO(Cart cart) {
        CartDTO dto = modelMapper.map(cart, CartDTO.class);
        List<ProductDTO> products = cart.getCartItems().stream()
                .map(ci -> {
                    ProductDTO p = modelMapper.map(ci.getProduct(), ProductDTO.class);
                    p.setQuantity(ci.getQuantity());
                    return p;
                })
                .collect(Collectors.toList());
        dto.setProducts(products);
        return dto;
    }

    @Override
    public CartDTO addProductToCartByEmail(String email, Long productId, Integer quantity) {
        // 1. Tìm User từ email (Lấy từ Token)
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        // 2. Tìm hoặc tạo mới Giỏ hàng cho User này
        Cart cart = cartRepo.findByUser(user)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    newCart.setTotalPrice(0.0);
                    return cartRepo.save(newCart);
                });

        // 3. Gọi hàm addProductToCart có sẵn để xử lý thêm sản phẩm/tính tiền
        return addProductToCart(cart.getCartId(), productId, quantity);
    }

    @Override
    public Cart getCartById(Long cartId) {
        return cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));
    }

    @Override
    @Transactional
    public void clearCartByCartId(Long cartId) {

        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        // trả hàng về kho
        for (CartItem ci : cart.getCartItems()) {
            Product p = ci.getProduct();
            p.setQuantity(p.getQuantity() + ci.getQuantity());
            productRepo.save(p);
        }

        // xóa cart items
        cartItemRepo.deleteAllItemsByCartId(cartId);
        cart.getCartItems().clear();

        cart.setTotalPrice(0.0);
        cartRepo.save(cart);
    }

    @Override
    public List<AdminCartDTO> getAllCartsForAdmin() {

        List<Cart> carts = cartRepo.findAll();

        return carts.stream().map(cart -> {

            List<AdminCartItemDTO> items = cart.getCartItems().stream().map(ci -> new AdminCartItemDTO(
                    ci.getProduct().getProductId(),
                    ci.getProduct().getProductName(),
                    ci.getProduct().getCategory().getCategoryName(),
                    ci.getQuantity(),
                    ci.getProductPrice(),
                    ci.getDiscount(),
                    ci.getProduct().getImage())).toList();

            return new AdminCartDTO(
                    cart.getCartId(),
                    cart.getUser().getEmail(),
                    cart.getTotalPrice(),
                    items.size(),
                    items);
        }).toList();
    }

}