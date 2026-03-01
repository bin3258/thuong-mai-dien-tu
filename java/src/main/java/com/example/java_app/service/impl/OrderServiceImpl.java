package com.example.java_app.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import com.example.java_app.entity.Cart;
import com.example.java_app.entity.CartItem;
import com.example.java_app.entity.Order;
import com.example.java_app.entity.OrderItem;
import com.example.java_app.entity.Payment;
import com.example.java_app.entity.Product;

import com.example.java_app.exceptions.APIException;
import com.example.java_app.exceptions.ResourceNotFoundException;

import com.example.java_app.payloads.OrderDTO;
import com.example.java_app.payloads.OrderItemDTO;
import com.example.java_app.payloads.OrderResponse;
import com.example.java_app.repository.AddressRepo;
import com.example.java_app.repository.CartItemRepo;
import com.example.java_app.repository.CartRepo;
import com.example.java_app.repository.OrderItemRepo;
import com.example.java_app.repository.OrderRepo;
import com.example.java_app.repository.PaymentRepo;
import com.example.java_app.repository.UserRepo;
import com.example.java_app.service.CartService;
import com.example.java_app.service.OrderService;
import com.example.java_app.service.ShippingService;
import jakarta.transaction.Transactional;
import com.example.java_app.entity.Address;
import com.example.java_app.entity.User;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {
    @Autowired
    private AddressRepo addressRepo;
    @Autowired
    private CartRepo cartRepo;

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private PaymentRepo paymentRepo;

    @Autowired
    private OrderItemRepo orderItemRepo;

    @Autowired
    private CartItemRepo cartItemRepo;

    @Autowired
    private CartService cartService;

    @Autowired
    private ModelMapper modelMapper;
    @Autowired
    private ShippingService shippingService;
    @Autowired
    private UserRepo userRepo;
    // ======================================================
    // 1) COD / PLACE ORDER
    // ======================================================

    @Override
    public OrderDTO updateShippingAddress(
            String emailId,
            Long orderId,
            String shippingAddress, // giữ signature cũ để không ảnh hưởng controller
            Double distanceKm) {

        Order order = orderRepo.findOrderByEmailAndOrderId(emailId, orderId);

        if (order == null) {
            throw new ResourceNotFoundException("Order", "orderId", orderId);
        }

        if (shippingAddress == null || distanceKm == null) {
            throw new APIException("Shipping address or distance is missing");
        }

        double shippingFee = shippingService.calculateShippingFee(distanceKm);

        // 🔥 vì bạn đã tách cột → lưu vào shippingStreet
        order.setShippingStreet(shippingAddress);
        order.setDistanceKm(distanceKm);
        order.setShippingFee(shippingFee);

        double itemsTotal = order.getOrderItems().stream()
                .mapToDouble(i -> i.getOrderedProductPrice() * i.getQuantity())
                .sum();

        order.setTotalAmount(itemsTotal + shippingFee);

        return modelMapper.map(orderRepo.save(order), OrderDTO.class);
    }

    // ======================================================
    // 2) PLACE ORDER (FIXED SHIPPING PART)
    // ======================================================

    @Override
    public OrderDTO placeOrder(String emailId, Long cartId, String paymentMethod, OrderDTO orderDTO) {

        Cart cart = cartRepo.findCartByEmailAndCartId(emailId, cartId);
        if (cart == null || cart.getCartItems().isEmpty()) {
            throw new APIException("Cart is empty or not found");
        }

        Order order = new Order();
        order.setEmail(emailId);
        order.setOrderDate(LocalDate.now());
        order.setOrderStatus("CREATED");
        order.setPaymentStatus(orderDTO.getPaymentStatus());

        // ===== PAYMENT =====
        Payment payment = new Payment();
        payment.setPaymentMethod(paymentMethod);
        payment.setCartId(cartId);
        payment.setOrder(order);

        if ("PAID".equalsIgnoreCase(orderDTO.getPaymentStatus())) {
            payment.setPaymentStatus("PAID");
            payment.setPaymentDate(LocalDateTime.now());
        } else {
            payment.setPaymentStatus("PENDING");
        }

        order.setPayment(payment);

        // ===== ORDER ITEMS =====
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cart.getCartItems()) {

            Product product = cartItem.getProduct();

            if (product.getQuantity() < cartItem.getQuantity()) {
                throw new APIException("Product out of stock: " + product.getProductName());
            }

            product.setQuantity(product.getQuantity() - cartItem.getQuantity());

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(cartItem.getQuantity());
            item.setDiscount(cartItem.getDiscount());
            item.setOrderedProductPrice(cartItem.getProductPrice());

            orderItems.add(item);
        }

        order.setOrderItems(orderItems);

        double itemsTotal = orderItems.stream()
                .mapToDouble(i -> i.getOrderedProductPrice() * i.getQuantity())
                .sum();

        // ======================================================
        // 🔥 FIXED SHIPPING (MAP FULL FIELDS)
        // ======================================================

        double shippingFee;

        if (orderDTO.getAddressId() != null) {

            Address address = addressRepo.findById(orderDTO.getAddressId())
                    .orElseThrow(() -> new APIException("Address not found"));

            User user = userRepo.findByEmail(emailId)
                    .orElseThrow(() -> new APIException("User not found"));

            order.setReceiverName(user.getFirstName() + " " + user.getLastName());
            order.setReceiverPhone(user.getMobileNumber());

            order.setShippingStreet(address.getStreet());
            order.setShippingWard(address.getState());
            order.setShippingDistrict(address.getCity());
            order.setShippingCity(address.getCity());
            order.setShippingCountry(address.getCountry());
            order.setShippingPincode(address.getPincode());

            if (orderDTO.getDistanceKm() == null) {
                throw new APIException("Distance is required to calculate shipping fee");
            }

            order.setDistanceKm(orderDTO.getDistanceKm());
            shippingFee = shippingService.calculateShippingFee(orderDTO.getDistanceKm());

        } else {

            if (orderDTO.getReceiverName() == null ||
                    orderDTO.getReceiverPhone() == null ||
                    orderDTO.getShippingStreet() == null ||
                    orderDTO.getDistanceKm() == null) {

                throw new APIException("Shipping information is missing");
            }

            order.setReceiverName(orderDTO.getReceiverName());
            order.setReceiverPhone(orderDTO.getReceiverPhone());

            order.setShippingStreet(orderDTO.getShippingStreet());
            order.setShippingWard(orderDTO.getShippingWard());
            order.setShippingDistrict(orderDTO.getShippingDistrict());
            order.setShippingCity(orderDTO.getShippingCity());
            order.setShippingCountry(orderDTO.getShippingCountry());
            order.setShippingPincode(orderDTO.getShippingPincode());

            order.setDistanceKm(orderDTO.getDistanceKm());
            shippingFee = shippingService.calculateShippingFee(orderDTO.getDistanceKm());
        }

        order.setShippingFee(shippingFee);
        order.setTotalAmount(itemsTotal + shippingFee);

        // ======================================================

        Order savedOrder = orderRepo.save(order);

        // CLEAR CART
        cartItemRepo.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalPrice(0.0);
        cartRepo.save(cart);

        OrderDTO res = modelMapper.map(savedOrder, OrderDTO.class);
        res.setShippingFee(savedOrder.getShippingFee());
        res.setOrderItems(
                savedOrder.getOrderItems().stream()
                        .map(i -> modelMapper.map(i, OrderItemDTO.class))
                        .toList());

        return res;
    }

    // ======================================================
    // 2) USER ORDERS
    // ======================================================
    @Override
    public List<OrderDTO> getOrdersByUser(String emailId) {
        List<Order> orders = orderRepo.findAllByEmail(emailId);
        if (orders.isEmpty()) {
            throw new APIException("No orders found");
        }
        return orders.stream()
                .map(o -> modelMapper.map(o, OrderDTO.class))
                .collect(Collectors.toList());
    }

    // ======================================================
    // 3) GET SINGLE ORDER
    // ======================================================
    @Override
    public OrderDTO getOrder(String emailId, Long orderId) {
        Order order = orderRepo.findOrderByEmailAndOrderId(emailId, orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order", "orderId", orderId);
        }
        return modelMapper.map(order, OrderDTO.class);
    }

    // ======================================================
    // 4) ADMIN: ALL ORDERS
    // ======================================================
    @Override
    public OrderResponse getAllOrders(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder) {

        Sort sort = sortOrder.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
        Page<Order> page = orderRepo.findAll(pageable);

        if (page.isEmpty()) {
            throw new APIException("No orders found");
        }

        OrderResponse res = new OrderResponse();
        res.setContent(
                page.getContent().stream()
                        .map(o -> modelMapper.map(o, OrderDTO.class))
                        .toList());
        res.setPageNumber(page.getNumber());
        res.setPageSize(page.getSize());
        res.setTotalElements(page.getTotalElements());
        res.setTotalPages(page.getTotalPages());
        res.setLastPage(page.isLast());
        return res;
    }

    // ======================================================
    // 5) ADMIN UPDATE ORDER STATUS
    // ======================================================
    @Transactional
    @Override
    public OrderDTO updateOrder(String emailId, Long orderId, String orderStatus) {

        System.out.println("OrderStatus nhận được: [" + orderStatus + "]");

        Order order = orderRepo.findOrderByEmailAndOrderId(emailId, orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order", "orderId", orderId);
        }

        if ("DONE".equalsIgnoreCase(orderStatus)) {

            Payment payment = order.getPayment();

            if (payment != null &&
                    "COD".equalsIgnoreCase(payment.getPaymentMethod()) &&
                    !"PAID".equalsIgnoreCase(payment.getPaymentStatus())) {

                payment.setPaymentStatus("PAID");
                payment.setPaymentDate(LocalDateTime.now());
                order.setPaymentStatus("PAID");
            }
        }

        order.setOrderStatus(orderStatus);

        return modelMapper.map(orderRepo.save(order), OrderDTO.class);
    }

    // ======================================================
    // 6) VNPAY CONFIRM
    // ======================================================
    @Override
    public OrderDTO placeOrderVnpay(String emailId,
            Long cartId,
            String txnRef,
            OrderDTO orderDTO) {

        Cart cart = cartRepo.findCartByEmailAndCartId(emailId, cartId);
        if (cart == null || cart.getCartItems().isEmpty()) {
            throw new APIException("Cart is empty or not found");
        }

        Order order = new Order();
        order.setEmail(emailId);
        order.setOrderDate(LocalDate.now());
        order.setOrderStatus("CREATED");
        order.setPaymentStatus("PENDING");

        // ===== PAYMENT =====
        Payment payment = new Payment();
        payment.setPaymentMethod("VNPAY");
        payment.setPaymentStatus("PENDING");
        payment.setTxnRef(txnRef);
        payment.setCartId(cartId);
        payment.setOrder(order);

        order.setPayment(payment);

        // ===== ORDER ITEMS =====
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cart.getCartItems()) {

            Product product = cartItem.getProduct();

            if (product.getQuantity() < cartItem.getQuantity()) {
                throw new APIException("Product out of stock: " + product.getProductName());
            }

            product.setQuantity(product.getQuantity() - cartItem.getQuantity());

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(cartItem.getQuantity());
            item.setDiscount(cartItem.getDiscount());
            item.setOrderedProductPrice(cartItem.getProductPrice());

            orderItems.add(item);
        }

        order.setOrderItems(orderItems);

        double itemsTotal = orderItems.stream()
                .mapToDouble(i -> i.getOrderedProductPrice() * i.getQuantity())
                .sum();

        // ================= SHIPPING PART =================

        double shippingFee;

        if (orderDTO.getAddressId() != null) {

            Address address = addressRepo.findById(orderDTO.getAddressId())
                    .orElseThrow(() -> new APIException("Address not found"));

            User user = userRepo.findByEmail(emailId)
                    .orElseThrow(() -> new APIException("User not found"));

            order.setReceiverName(user.getFirstName() + " " + user.getLastName());
            order.setReceiverPhone(user.getMobileNumber());

            order.setShippingStreet(address.getStreet());
            order.setShippingWard(address.getState());
            order.setShippingDistrict(address.getCity());
            order.setShippingCity(address.getCity());
            order.setShippingCountry(address.getCountry());
            order.setShippingPincode(address.getPincode());

            order.setDistanceKm(orderDTO.getDistanceKm());
            shippingFee = shippingService.calculateShippingFee(orderDTO.getDistanceKm());

        } else {

            order.setReceiverName(orderDTO.getReceiverName());
            order.setReceiverPhone(orderDTO.getReceiverPhone());

            order.setShippingStreet(orderDTO.getShippingStreet());
            order.setShippingWard(orderDTO.getShippingWard());
            order.setShippingDistrict(orderDTO.getShippingDistrict());
            order.setShippingCity(orderDTO.getShippingCity());
            order.setShippingCountry(orderDTO.getShippingCountry());
            order.setShippingPincode(orderDTO.getShippingPincode());

            order.setDistanceKm(orderDTO.getDistanceKm());
            shippingFee = shippingService.calculateShippingFee(orderDTO.getDistanceKm());
        }

        order.setShippingFee(shippingFee);
        order.setTotalAmount(itemsTotal + shippingFee);

        // ==================================================

        Order savedOrder = orderRepo.save(order);

        return modelMapper.map(savedOrder, OrderDTO.class);
    }

    @Override
    public OrderDTO confirmVnpayPayment(String txnRef) {

        Payment payment = paymentRepo.findByTxnRef(txnRef)
                .orElseThrow(() -> new APIException("Payment not found for txnRef=" + txnRef));

        if ("PAID".equalsIgnoreCase(payment.getPaymentStatus())) {
            return modelMapper.map(payment.getOrder(), OrderDTO.class);
        }

        payment.setPaymentStatus("PAID");
        payment.setPaymentDate(LocalDateTime.now());
        Order order = payment.getOrder();
        order.setOrderStatus("ACCEPTED");
        order.setPaymentStatus("PAID");

        paymentRepo.save(payment);
        orderRepo.save(order);

        if (payment.getCartId() != null) {
            cartService.clearCartByCartId(payment.getCartId());
        }

        return modelMapper.map(order, OrderDTO.class);
    }

    @Override
    public List<OrderDTO> getOrdersByUserAndStatus(String emailId, String status) {

        List<Order> orders;

        // 🔥 TAB "CHƯA THANH TOÁN"
        if ("PENDING".equalsIgnoreCase(status)) {

            orders = orderRepo
                    .findAllByEmailAndOrderStatusAndPaymentStatus(
                            emailId,
                            "CREATED",
                            "PENDING");

        } else {

            // TAB "ĐÃ XÁC NHẬN"
            orders = orderRepo
                    .findAllByEmailAndOrderStatus(emailId, status);
        }

        return orders.stream()
                .map(o -> modelMapper.map(o, OrderDTO.class))
                .toList();
    }
}
