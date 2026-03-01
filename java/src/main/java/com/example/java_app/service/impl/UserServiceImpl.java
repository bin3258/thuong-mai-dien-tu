package com.example.java_app.service.impl;

import java.util.List;
import java.util.stream.Collectors;
import java.util.HashSet;
import java.util.Set;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.java_app.config.AppConstants;
import com.example.java_app.entity.Address;
import com.example.java_app.entity.Role;
import com.example.java_app.entity.User;
import com.example.java_app.exceptions.APIException;
import com.example.java_app.exceptions.ResourceNotFoundException;
import com.example.java_app.payloads.AddressDTO;
import com.example.java_app.payloads.AdminUpdateUserDTO;
import com.example.java_app.payloads.UserDTO;
import com.example.java_app.payloads.UserResponse;
import com.example.java_app.repository.AddressRepo;
import com.example.java_app.repository.RoleRepo;
import com.example.java_app.repository.UserRepo;
import com.example.java_app.service.UserService;

import jakarta.transaction.Transactional;

@Transactional
@Service
public class UserServiceImpl implements UserService {

        @Autowired
        private UserRepo userRepo;

        @Autowired
        private RoleRepo roleRepo;

        @Autowired
        private AddressRepo addressRepo;

        // @Autowired
        // private CartService cartService;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Autowired
        private ModelMapper modelMapper;

        @Override
        public UserDTO registerUser(UserDTO userDTO) {
                try {
                        User user = modelMapper.map(userDTO, User.class);
                        user.setPassword(passwordEncoder.encode(userDTO.getPassword()));

                        Role role = roleRepo.findById(AppConstants.USER_ID)
                                        .orElseThrow(() -> new ResourceNotFoundException("Role", "roleId",
                                                        AppConstants.USER_ID));
                        user.getRoles().add(role);

                        // KIỂM TRA NULL TẠI ĐÂY
                        if (userDTO.getAddress() == null) {
                                throw new APIException("Địa chỉ không được để trống!");
                        }

                        String country = userDTO.getAddress().getCountry();
                        String state = userDTO.getAddress().getState();
                        String city = userDTO.getAddress().getCity();
                        String pincode = userDTO.getAddress().getPincode();
                        String street = userDTO.getAddress().getStreet();
                        String buildingName = userDTO.getAddress().getBuildingName();

                        // Các logic xử lý address tiếp theo giữ nguyên...
                        Address address = addressRepo
                                        .findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(
                                                        country, state, city, pincode, street, buildingName);

                        if (address == null) {
                                address = new Address(country, state, city, pincode, street, buildingName);
                                address = addressRepo.save(address);
                        }

                        user.setAddresses(List.of(address));
                        User registeredUser = userRepo.save(user);

                        // Chuyển đổi ngược lại DTO để trả về
                        UserDTO responseDTO = modelMapper.map(registeredUser, UserDTO.class);
                        responseDTO.setAddress(modelMapper.map(address, AddressDTO.class));

                        return responseDTO;

                } catch (DataIntegrityViolationException e) {
                        throw new APIException("User already exists with emailId: " + userDTO.getEmail());
                }
        }

        @Override
        public UserResponse getAllUsers(Integer pageNumber, Integer pageSize,
                        String sortBy, String sortOrder) {

                Sort sortByAndOrder = sortOrder.equalsIgnoreCase("asc")
                                ? Sort.by(sortBy).ascending()
                                : Sort.by(sortBy).descending();

                Pageable pageDetails = PageRequest.of(pageNumber, pageSize, sortByAndOrder);

                Page<User> pageUsers = userRepo.findAll(pageDetails);

                List<User> users = pageUsers.getContent();

                if (users.size() == 0) {
                        throw new APIException("No User exists !!!");
                }

                List<UserDTO> userDTOs = users.stream().map(user -> {

                        UserDTO dto = modelMapper.map(user, UserDTO.class);

                        if (user.getAddresses().size() != 0) {
                                dto.setAddress(
                                                modelMapper.map(
                                                                user.getAddresses().stream().findFirst().get(),
                                                                AddressDTO.class));
                        }

                        // CartDTO cart = modelMapper.map(user.getCart(), CartDTO.class);
                        // List<ProductDTO> products = user.getCart().getCartItems().stream()
                        // .map(item -> modelMapper.map(item.getProduct(), ProductDTO.class))
                        // .collect(Collectors.toList());

                        // dto.setCart(cart);
                        // dto.getCart().setProducts(products);

                        return dto;

                }).collect(Collectors.toList());

                UserResponse userResponse = new UserResponse();

                userResponse.setContent(userDTOs);
                userResponse.setPageNumber(pageUsers.getNumber());
                userResponse.setPageSize(pageUsers.getSize());
                userResponse.setTotalElements(pageUsers.getTotalElements());
                userResponse.setTotalPages(pageUsers.getTotalPages());
                userResponse.setLastPage(pageUsers.isLast());

                return userResponse;
        }

        @Override
        public UserDTO getUserById(Long userId) {

                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

                UserDTO userDTO = modelMapper.map(user, UserDTO.class);

                userDTO.setAddress(
                                modelMapper.map(
                                                user.getAddresses().stream().findFirst().get(),
                                                AddressDTO.class));

                // CartDTO cart = modelMapper.map(user.getCart(), CartDTO.class);
                // List<ProductDTO> products = user.getCart().getCartItems().stream()
                // .map(item -> modelMapper.map(item.getProduct(), ProductDTO.class))
                // .collect(Collectors.toList());

                // userDTO.setCart(cart);
                // userDTO.getCart().setProducts(products);

                return userDTO;
        }

        @Override
        public UserDTO updateUser(Long userId, UserDTO userDTO) {
                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

                // 1. Cập nhật thông tin cơ bản
                user.setFirstName(userDTO.getFirstName());
                user.setLastName(userDTO.getLastName());
                user.setMobileNumber(userDTO.getMobileNumber());
                user.setEmail(userDTO.getEmail());

                // 2. Cập nhật mật khẩu
                if (userDTO.getPassword() != null && !userDTO.getPassword().isBlank()
                                && !userDTO.getPassword().equals("KEEP_OLD_PASSWORD")) {
                        user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
                }

                // 3. Cập nhật địa chỉ (Tối ưu để không tạo rác)
                if (userDTO.getAddress() != null) {
                        AddressDTO addrDTO = userDTO.getAddress();

                        if (!user.getAddresses().isEmpty()) {
                                // Lấy địa chỉ đầu tiên đang liên kết với User và sửa nội dung của nó
                                // Hibernate sẽ tự hiểu đây là lệnh UPDATE bản ghi cũ
                                Address existingAddress = user.getAddresses().get(0);

                                existingAddress.setBuildingName(addrDTO.getBuildingName());
                                existingAddress.setStreet(addrDTO.getStreet());
                                existingAddress.setCity(addrDTO.getCity());
                                existingAddress.setState(addrDTO.getState());
                                existingAddress.setCountry(addrDTO.getCountry());
                                existingAddress.setPincode(addrDTO.getPincode());
                        } else {
                                // Trường hợp user chưa từng có địa chỉ mới cần tạo mới hoặc tìm địa chỉ chung
                                Address address = addressRepo
                                                .findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(
                                                                addrDTO.getCountry(), addrDTO.getState(),
                                                                addrDTO.getCity(),
                                                                addrDTO.getPincode(), addrDTO.getStreet(),
                                                                addrDTO.getBuildingName());

                                if (address == null) {
                                        address = new Address(addrDTO.getCountry(), addrDTO.getState(),
                                                        addrDTO.getCity(),
                                                        addrDTO.getPincode(), addrDTO.getStreet(),
                                                        addrDTO.getBuildingName());
                                        address = addressRepo.save(address);
                                }
                                user.getAddresses().add(address);
                        }
                }

                User updatedUser = userRepo.save(user);

                // Map kết quả trả về
                UserDTO responseDTO = modelMapper.map(updatedUser, UserDTO.class);
                if (!updatedUser.getAddresses().isEmpty()) {
                        responseDTO.setAddress(modelMapper.map(updatedUser.getAddresses().get(0), AddressDTO.class));
                }
                return responseDTO;
        }

        @Override
        public String deleteUser(Long userId) {
                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

                // Lấy danh sách địa chỉ trước khi xóa user
                List<Address> addresses = user.getAddresses();

                // Xóa User (Hibernate tự xóa liên kết trong bảng user_role và user_address)
                userRepo.delete(user);

                // Tùy chọn: Dọn dẹp địa chỉ nếu không còn ai sử dụng (để tránh rác DB)
                for (Address addr : addresses) {
                        // Nếu địa chỉ này chỉ thuộc về 1 mình user này, bạn có thể cân nhắc xóa nó
                        // Lưu ý: Chỉ nên xóa nếu bạn chắc chắn Address này không dùng chung
                        // addressRepo.delete(addr);
                }

                return "User with userId " + userId + " deleted successfully!!!";
        }

        @Override
        public String forgotPassword(String email) {

                User user = userRepo.findByEmail(email)
                                .orElse(null);

                // 🔐 Không tiết lộ email tồn tại hay không
                if (user == null) {
                        return "Nếu email tồn tại, mật khẩu mới đã được tạo.";
                }

                // 1️⃣ Sinh mật khẩu mới (8 ký tự)
                String newPassword = generateRandomPassword(8);

                // 2️⃣ Encode mật khẩu
                String encodedPassword = passwordEncoder.encode(newPassword);

                // 3️⃣ Update DB
                user.setPassword(encodedPassword);
                userRepo.save(user);

                // ⚠️ TẠM THỜI TRẢ PASSWORD ĐỂ TEST POSTMAN
                // SAU NÀY GỬI EMAIL → KHÔNG TRẢ
                return "Mật khẩu mới của bạn là: " + newPassword;
        }

        private String generateRandomPassword(int length) {
                String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
                StringBuilder password = new StringBuilder();
                for (int i = 0; i < length; i++) {
                        int index = (int) (Math.random() * chars.length());
                        password.append(chars.charAt(index));
                }
                return password.toString();
        }

        @Override
        public UserDTO getUserByEmail(String email) {
                User user = userRepo.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

                UserDTO userDTO = modelMapper.map(user, UserDTO.class);

                // Bổ sung logic lấy địa chỉ đầu tiên từ List gán vào DTO
                if (user.getAddresses() != null && !user.getAddresses().isEmpty()) {
                        Address address = user.getAddresses().get(0);
                        userDTO.setAddress(modelMapper.map(address, AddressDTO.class));
                }

                return userDTO;
        }

        @Override
        public UserDTO updateUserStatus(Long userId, boolean enabled) {

                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

                user.setEnabled(enabled);

                User updatedUser = userRepo.save(user);

                UserDTO dto = modelMapper.map(updatedUser, UserDTO.class);

                if (!updatedUser.getAddresses().isEmpty()) {
                        dto.setAddress(
                                        modelMapper.map(updatedUser.getAddresses().get(0), AddressDTO.class));
                }

                return dto;
        }

        @Override
        public UserDTO updateUserRole(Long userId, String roleName) {

                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

                Role role = roleRepo.findByRoleName(roleName.toUpperCase())
                                .orElseThrow(() -> new ResourceNotFoundException("Role", "roleName", roleName));

                user.getRoles().clear();
                user.getRoles().add(role);

                User updatedUser = userRepo.save(user);

                UserDTO dto = modelMapper.map(updatedUser, UserDTO.class);

                if (!updatedUser.getAddresses().isEmpty()) {
                        dto.setAddress(
                                        modelMapper.map(updatedUser.getAddresses().get(0), AddressDTO.class));
                }

                return dto;
        }

        @Transactional
        @Override // Thêm Override nếu nó thuộc Interface
        public UserDTO adminUpdateUser(Long userId, AdminUpdateUserDTO dto) {
                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

                // Cập nhật thông tin cơ bản
                user.setFirstName(dto.getFirstName());
                user.setLastName(dto.getLastName());
                user.setEmail(dto.getEmail());
                user.setEnabled(dto.isEnabled());

                // Xử lý Role an toàn
                if (dto.getRole() != null && !dto.getRole().isBlank()) {
                        String roleName = dto.getRole().startsWith("ROLE_") ? dto.getRole()
                                        : "ROLE_" + dto.getRole().toUpperCase();
                        Role role = roleRepo.findByRoleName(roleName)
                                        .orElseThrow(() -> new ResourceNotFoundException("Role", "name", roleName));

                        user.getRoles().clear();
                        user.getRoles().add(role);
                }

                User updatedUser = userRepo.saveAndFlush(user);

                // Chuyển đổi sang UserDTO để trả về
                UserDTO response = modelMapper.map(updatedUser, UserDTO.class);

                // Đảm bảo roles được trả về dưới dạng Set<String> để Frontend dễ xử lý
                response.setRoles(updatedUser.getRoles().stream()
                                .map(Role::getRoleName)
                                .collect(Collectors.toSet()));

                return response;
        }
}
