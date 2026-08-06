# Android2 - Hệ Thống Bán Hàng Điện Thoại Fullstack

## 📌 1. Giới thiệu

**Android2** là một hệ thống thương mại điện tử hoàn chỉnh dành cho thiết bị di động, xây dựng theo mô hình **Fullstack** gồm 5 thành phần hoạt động kết nối với nhau:

| # | Thành phần | Thư mục | Vai trò |
|---|-----------|---------|---------|
| 1 | **Mobile App** | `app-BanHang/` | Ứng dụng khách hàng (React Native / Expo) |
| 2 | **Backend API** | `java/` | REST API cung cấp dữ liệu & nghiệp vụ (Spring Boot) |
| 3 | **Admin Web** | `my-admin/` | Trang quản trị nội dung & đơn hàng (React Admin) |
| 4 | **Cổng thanh toán** | `vnpay/` | Trung gian thanh toán VNPay (Node.js Express) |
| 5 | **Chatbot AI** | `AI-Gemini/` | Trợ lý ảo tư vấn sản phẩm (Python Flask + Gemini) |

### Kiến trúc hệ thống

```
                          ┌──────────────────────────┐
                          │      MySQL Database      │
                          │      (DB: android2)      │
                          └────────────┬─────────────┘
                                       │
        ┌──────────────┐  JWT/HTTP   ┌─▼──────────────┐  HTTP   ┌──────────────┐
        │  Mobile App  │◄────────────►│    Backend     │◄───────►│  Admin Web   │
        │ app-BanHang  │  REST API   │  Spring Boot   │   REST  │   my-admin   │
        │  (ReactNtv)  │  :8080/api  │  (port 8080)   │   :5173 │ (ReactAdmin) │
        └──────┬───────┘             └─────┬──────────┘         └──────────────┘
               │                           │
               │ VNPay URL / callback      │ /api/public/vnpay/create-order
               ▼                           │ /api/public/vnpay/confirm
        ┌──────────────┐                   │
        │  VNPay Node  │◄──────────────────┘
        │  (port 3000) │
        └──────────────┘
               ▲
               │ /context/products, /cart/{email}
        ┌──────┴───────┐
        │   AI Flask   │──► Google Gemini 2.5 Flash
        │  (port 5000) │
        └──────────────┘
```

### Tính năng chính

- **Khách hàng**: xem sản phẩm theo danh mục, tìm kiếm nâng cao (từ khóa + giá), sản phẩm mới/khuyến mãi, giỏ hàng, đặt hàng, thanh toán **COD / VNPay**, theo dõi đơn hàng, đánh giá sản phẩm kèm ảnh, chatbot AI gợi ý sản phẩm.
- **Quản trị**: quản lý danh mục, sản phẩm, giỏ hàng, đơn hàng (cập nhật trạng thái), đánh giá (phản hồi admin), người dùng (khóa/mở, đổi vai trò).
- **AI**: tư vấn sản phẩm dựa trên context sản phẩm + giỏ hàng thật của người dùng.

---

## 🛠 2. Tổng quan công nghệ

| Thành phần | Công nghệ chính | Phiên bản | Port |
|-----------|----------------|-----------|------|
| Mobile App | React Native, Expo, TypeScript | RN 0.81.5 / React 19 / Expo SDK 54 | - |
| Backend | Spring Boot, Java, Maven, MySQL, JWT, Swagger | Spring Boot 3.2.5 / Java 21 | 8080 |
| Admin Web | React Admin, Vite, TypeScript, MUI | React Admin 5.13 / Vite 6 | 5173 |
| Thanh toán | Node.js, Express, vnpay, ngrok | Express 5 / vnpay 2.4.4 | 3000 |
| Chatbot AI | Python, Flask, Google Generative AI | gemini-2.5-flash | 5000 |

---

## 📱 3. ĐI SÂU VÀO REACT NATIVE (`app-BanHang/`)

Đây là thành phần chính của dự án. Ứng dụng dành cho khách hàng, phát triển bằng **React Native + Expo**, giao tiếp với Backend qua REST API.

### 3.1. Nền tảng & công nghệ cốt lõi

| Công nghệ | Phiên bản | Vai trò |
|-----------|-----------|---------|
| **React Native** | 0.81.5 | Framework mobile (Android/iOS/Web) |
| **React** | 19.1.0 | Thư viện UI |
| **Expo SDK** | ~54.0.33 | Bộ công cụ phát triển & build |
| **TypeScript** | ~5.9.2 | Ngôn ngữ lập trình (type-safe) |
| **New Architecture** | `newArchEnabled: true` | Kiến trúc mới của RN (app.json) |
| **expo-dev-client** | ~6.0.20 | Build dev client cho native module |
| **Android native** | - | Thư mục `android/` (Gradle) do `expo prebuild` tạo |

**Cấu hình `app.json`:**
- Tên ứng dụng: `app-BanHang`, scheme deep link: **`appbanhang://`**
- `newArchEnabled: true`, `edgeToEdgeEnabled: false`
- Android package: `com.letai.appbanhang`, có **intent filter** nhận scheme `appbanhang` (để VNPay quay lại app)
- Plugins: `expo-router`, `expo-splash-screen`, `expo-web-browser`

**Scripts (package.json):**
```bash
npm start              # expo start
npm run android        # expo run:android
npm run ios            # expo run:ios
npm run web            # expo start --web
npm run lint           # expo lint
npm run reset-project  # reset project mẫu
```

### 3.2. Điều hướng - `expo-router` v5 (File-based Routing)

Toàn bộ màn hình nằm trong thư mục `app/`, chia 3 nhóm route:

#### a) `app/(tabs)/` - Thanh tab chính (5 tab, tab giữa là chatbot nổi)

| Màn hình | File | Chức năng |
|----------|------|-----------|
| Trang chủ | `home.tsx` | Banner, danh mục, sản phẩm mới, khuyến mãi, lưới sản phẩm |
| Danh mục | `categories.tsx` | Sidebar danh mục + lưới sản phẩm theo danh mục |
| **Chatbot AI** | `chatbot.tsx` | Giao diện chat gọi AI Flask/Gemini, hiện card sản phẩm |
| Tìm kiếm | `search.tsx` | Tìm kiếm nâng cao (keyword, danh mục, khoảng giá) |
| Tài khoản | `profile.tsx` | Thông tin cá nhân, đơn hàng, đăng xuất |

> Tab bar được custom hoàn toàn bằng **react-native-reanimated**: icon scale bằng `withSpring`, nút chatbot dạng **floating button** nổi giữa tab bar, có underline trượt theo tab (`useSharedValue` + `useAnimatedStyle`).

#### b) `app/(stack)/` - Stack màn hình chức năng

| Màn hình | File | Chức năng |
|----------|------|-----------|
| Trang chủ (gốc) | `index.tsx` | Màn hình khởi đầu của stack |
| Đăng nhập | `login.tsx` | Đăng nhập, lưu JWT |
| Đăng ký | `signup.tsx` | Tạo tài khoản mới |
| Quên mật khẩu | `forgot.tsx`, `forgot-password.tsx`, `reset.tsx` | Quy trình quên/đặt lại mật khẩu |
| Chi tiết sản phẩm | `product-detail.tsx` | Ảnh, giá, đánh giá, sản phẩm liên quan, thêm giỏ |
| Chi tiết danh mục | `category-detail.tsx` | Sản phẩm theo danh mục |
| Danh sách đơn | `order.tsx` | Đơn hàng của tôi, lọc theo trạng thái |
| Chi tiết đơn | `order-detail.tsx` | Chi tiết + tracking |
| Theo dõi | `tracking-detail.tsx` | Trạng thái giao hàng |
| Khám phá | `explore.tsx` | Tổng hợp sản phẩm |
| Mã giảm giá | `coupon.tsx` | Danh sách mã |
| Sửa hồ sơ | `edit-profile.tsx` | Cập nhật thông tin cá nhân |
| Thành công | `success.tsx` | Màn hình sau khi đặt hàng/thanh toán thành công |
| Thanh toán thất bại | `payment-failed.tsx` | Nhận deep link `appbanhang://payment-failed` |

#### c) `app/(shop)/` - Nhóm mua sắm (giỏ hàng & checkout)
- `cart.tsx` - Giỏ hàng (CartItemRow, OrderSummary)
- `checkout.tsx` - Thanh toán: chọn địa chỉ, tính phí ship, chọn **COD / VNPay**

#### d) `app/components/` - Component dùng chung
`AuthInput`, `PrimaryButton`, `OutlineButton`, `SectionHeader`, `cart/` (CartItemRow, OrderSummary), `category/` (CategoryGroupList, CategoryItem, CategorySidebar), `home/` (CategoryHome, HorizontalProductCard, HorizontalProductList, HotProductHome, ProductHome), `order/` (OrderItemCard, OrderStatusBadge), `review/` (ReviewSection).

### 3.3. Bảng thư viện chi tiết (nhóm theo chức năng)

| Nhóm | Thư viện | Phiên bản | Mục đích |
|------|----------|-----------|----------|
| **Networking** | `axios` | ^1.13.2 | Gọi REST API, có interceptor gắn JWT |
| **Xác thực** | `jwt-decode` | ^4.0.0 | Giải mã JWT lấy email/role |
| **Lưu trữ** | `@react-native-async-storage/async-storage` | 2.2.0 | Lưu token `jwt-token`, dữ liệu local |
| **Animation** | `react-native-reanimated` | ^4.2.2 | Tab bar, icon scale, underline, chuyển động |
| | `moti` | ^0.30.0 | Animation declarative (dựng trên reanimated) |
| | `lottie-react-native` | ~7.3.1 | Hiệu ứng Lottie (file `assets/failed.json`) |
| | `react-native-animatable` | ^1.4.0 | Animation đơn giản kiểu declarative |
| | `expo-linear-gradient` | ~15.0.8 | Gradient nền, nút bấm |
| **Toast/Thông báo** | `react-native-toast-message` | ^2.3.3 | Toast chính (utils/toast.ts: showSuccess/Error/Info) |
| | `react-native-flash-message` | ^0.4.2 | Flash message |
| | `react-native-root-toast` | ^4.0.1 | Root toast |
| **Hiển thị** | `react-native-markdown-display` | ^7.0.2 | Render markdown từ câu trả lời AI |
| | `expo-image` | ~3.0.11 | Hiển thị & cache ảnh |
| | `expo-image-picker` | ~17.0.10 | Chọn ảnh tải lên khi đánh giá |
| **Media/Thiết bị** | `expo-clipboard` | ~8.0.8 | Copy nội dung |
| | `expo-haptics` | ~15.0.8 | Rung phản hồi cảm ứng |
| | `expo-splash-screen` | ~31.0.13 | Màn hình splash |
| | `expo-status-bar` | ~3.0.9 | Điều khiển status bar |
| | `expo-system-ui` | ~6.0.9 | System UI |
| **Deep link/Web** | `expo-linking` | ~8.0.11 | Mở URL, xử lý deep link `appbanhang://` |
| | `expo-web-browser` | ~15.0.10 | Mở trình duyệt thanh toán VNPay |
| | `react-native-webview` | 13.15.0 | WebView |
| | `react-native-web` | ~0.21.0 | Chạy trên nền web |
| **Navigation** | `expo-router` | ^5.1.11 | Điều hướng file-based |
| | `@react-navigation/*` | v7.x | Nền tảng của expo-router |
| | `react-native-safe-area-context` | ~5.6.0 | Safe area |
| | `react-native-screens` | ~4.16.0 | Tối ưu màn hình native |
| | `react-native-gesture-handler` | ~2.28.0 | Gesture (yêu cầu bởi reanimated) |
| **Icon** | `@expo/vector-icons` | ^15.0.3 | Ionicons, MaterialIcons... |
| | `react-native-vector-icons` | ^10.3.0 | Icon vector bổ sung |
| **Web/React** | `react-dom` | 19.1.0 | Render web |
| **Build/Dev** | `typescript`, `eslint`, `eslint-config-expo`, `@react-native/community/cli`, `@react-native/babel-preset`, `@react-native/metro-config` | - | Công cụ phát triển |

### 3.4. Tầng Services (thư mục `services/`) - Giao tiếp Backend

Tất cả API được đóng gói tại đây. Có **2 axios instance** trong `services/api.ts`:

- **`publicApi`** - Không cần token (`baseURL: http://IP:8080/api`)
- **`privateApi`** - **Request interceptor** tự gắn `Authorization: Bearer <token>` từ AsyncStorage; **Response interceptor** log lỗi 401/403/network

| File | Chức năng | Auth |
|------|-----------|------|
| `api.ts` | BASE_URL, publicApi/privateApi + interceptors | - |
| `auth.api.ts` | POST /login, /public/forgot-password; lưu JWT | Public |
| `auth.utils.ts` | `jwtDecode` lấy email/role từ token | - |
| `product.api.ts` | Products: list, detail, search, keyword, category, new, discount, related, advanced search, images | Public |
| `cart.api.ts` | Giỏ: me, add, update quantity, remove, clear | Private |
| `order.api.ts` | Place order (COD), my orders, detail, filter status, admin orders | Private |
| `order.admin.api.ts` | Admin: list, detail, update status | Private |
| `review.api.ts` | Đánh giá: get by product, create, update, upload images | Public/Private |
| `shipping.api.ts` | Tính phí vận chuyển | Public |
| `user.api.ts` | Profile: get me, update | Private |
| `ai.api.ts` | Gọi AI Flask `/ask` (timeout 15s) | Public |
| `vnpay.api.ts` | Gọi Node server tạo payment link | Public |

**⚠️ Các IP cấu hình quan trọng (phải sửa khi đổi máy):**

| File | Giá trị | Ghi chú |
|------|--------|---------|
| `services/api.ts` | `http://10.175.159.82:8080` | IP máy chạy **Backend Spring** |
| `services/ai.api.ts` | `http://192.168.226.1:5000` | IP máy chạy **AI Flask** |
| `services/vnpay.api.ts` | `http://10.175.159.82:3000` | IP máy chạy **Node VNPay** |
| `services/shipping.api.ts` | `http://10.0.2.2:8080/api` | `10.0.2.2` = localhost trong Android Emulator |

### 3.5. Các luồng nghiệp vụ quan trọng

#### a) Đăng nhập & xác thực JWT
1. `POST_LOGIN(email, password)` → `publicApi.post("/login")` → nhận `{ "jwt-token": "..." }`
2. Lưu token vào `AsyncStorage` key **`jwt-token`**
3. Các request sau: `privateApi` interceptor tự đọc token → gắn header `Authorization: Bearer ...`
4. `auth.utils.getCurrentUser()` dùng `jwtDecode` lấy `sub` (email) để hiển thị profile

#### b) Mua hàng COD (Thanh toán khi nhận hàng)
1. Checkout → `CALCULATE_SHIPPING(city)` lấy phí ship
2. `PLACE_ORDER_API(email, cartId, "COD", payload)` → POST `/api/public/users/{email}/carts/{cartId}/payments/COD/order`
3. Nếu 200/201 → `CLEAR_MY_CART()` → `router.replace("/success")`

#### c) Mua hàng VNPay (quan trọng)
1. Checkout chọn **VNPay** → `CREATE_VNPAY_PAYMENT(total, cartId, email, "appbanhang://success", payload)`
2. **Node server** (`vnpay/`) nhận request:
   - Gọi Spring `POST /api/public/vnpay/create-order` → tạo order **PENDING**
   - `vnpay.buildPaymentUrl(...)` → trả link thanh toán sandbox
3. App mở link bằng `expo-linking.openURL(url)` → người dùng thanh toán trên VNPay
4. VNPay redirect về `http://IP:3000/vnpay-return` → Node verify chữ ký → gọi `POST /api/public/vnpay/confirm` → chuyển order thành **ĐÃ THANH TOÁN**
5. Redirect về `appbanhang://success?status=success&cartId=...&total=...` (hoặc `appbanhang://payment-failed` nếu thất bại / `?status=invalid-signature` nếu sai chữ ký)

#### d) Chatbot AI (Gemini)
1. Người dùng gửi tin nhắn → `POST http://IP-AI:5000/ask` với `{ message }`
2. Flask lấy **context sản phẩm** + **giỏ hàng user** từ Spring → build prompt JSON
3. Gemini trả về JSON: `{ answer, products: [{ productId, name, price, image, category }] }`
4. App **lọc sản phẩm hợp lệ** (`typeof productId === "number"`) để chống AI bịa id
5. Render câu trả lời + danh sách **product card** (tap → chi tiết sản phẩm)

### 3.6. Cấu trúc thư mục đầy đủ

```
app-BanHang/
├─ app/                     # Màn hình (expo-router)
│  ├─ _layout.tsx           # Root layout (SafeArea + Stack + Toast)
│  ├─ (tabs)/               # 5 tab chính
│  ├─ (stack)/              # Stack chức năng
│  ├─ (shop)/               # cart, checkout
│  └─ components/           # Component dùng chung
├─ components/              # Component mẫu (themed, parallax, ui...)
├─ constants/theme.ts       # Màu sắc light/dark, font
├─ hooks/                   # use-color-scheme, use-theme-color
├─ services/                # 12 file API (đã liệt kê ở trên)
├─ utils/toast.ts           # Toast tiện ích
├─ assets/                  # Ảnh, lottie json
├─ android/                 # Project native (Gradle, expo prebuild)
└─ app.json / package.json / tsconfig.json / babel.config.js
```

---

## ☕ 4. Backend Spring Boot (`java/`)

### 4.1. Công nghệ

- **Spring Boot 3.2.5** + Java 21 + Maven
- Spring Web, Spring Data JPA, Spring Security, Bean Validation
- **MySQL** (mysql-connector-j)
- **JWT** bằng thư viện `java-jwt` (auth0) 4.4.0
- **Swagger/OpenAPI** bằng `springdoc-openapi` 2.5.0
- **ModelMapper 3.2.0** (DTO ↔ Entity), **Lombok**

### 4.2. Cấu trúc package (`src/main/java/com/example/java_app/`)

| Package | Nội dung |
|---------|----------|
| `controller/` | 13 Controller (điểm vào REST API) |
| `entity/` | 12 Entity: Address, Cart, CartItem, Category, Order, OrderItem, Payment, Product, Review, ReviewImage, Role, User |
| `repository/` | 13 Spring Data JPA Repository |
| `service/` + `service/impl/` | 11 Service interface + Implementation |
| `payloads/` | 28 DTO/Response: ProductDTO, OrderDTO, CartDTO, UserDTO, AdminOrderDTO... |
| `security/` | `JWTUtil` (tạo/verify JWT), `JWTFilter` (filter HTTP) |
| `config/` | SecurityConfig, SwaggerConfig, ContentConfig, UserInfoConfig, AppConstants |
| `exceptions/` | APIException, ResourceNotFoundException, MyGlobalExceptionHandler... |

### 4.3. Bảng Endpoint API đầy đủ

> Tiền tố chung `/api`. Ký hiệu: 🔓 public • 👤 user • 🔐 admin

#### Auth (`AuthController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/public/register` 🔓 | Đăng ký, trả `jwt-token` |
| POST | `/login` 🔓 | Đăng nhập user |
| POST | `/public/forgot-password` 🔓 | Quên mật khẩu |
| POST | `/admin/login` 🔓 | Đăng nhập admin (kiểm tra ROLE_ADMIN) |

#### Product (`ProductController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/admin/categories/{categoryId}/products` 🔐 | Thêm sản phẩm vào danh mục |
| GET | `/public/products` 🔓 | Danh sách (phân trang) |
| GET | `/public/products/{productId}` 🔓 | Chi tiết |
| GET | `/public/categories/{categoryId}/products` 🔓 | Sản phẩm theo danh mục |
| GET | `/public/products/keyword/{keyword}` 🔓 | Tìm theo từ khóa |
| GET | `/public/products/search` 🔓 | Tìm nâng cao (keyword + categoryId + min/maxPrice) |
| GET | `/public/products/new` 🔓 | Sản phẩm mới |
| GET | `/public/products/discount` 🔓 | Sản phẩm khuyến mãi |
| GET | `/public/products/{productId}/related` 🔓 | Sản phẩm liên quan |
| GET | `/public/products/image/{fileName}` 🔓 | Ảnh sản phẩm |
| PUT | `/admin/products/{productId}` 🔐 | Sửa sản phẩm |
| PUT | `/admin/products/{productId}/image` 🔐 | Sửa ảnh (multipart) |
| DELETE | `/admin/products/{productId}` 🔐 | Xóa sản phẩm |

#### Category (`CategoryController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/admin/categories` 🔐 | Tạo danh mục |
| GET | `/public/categories` 🔓 | Danh sách (phân trang) |
| GET | `/public/categories/{categoryId}` 🔓 | Chi tiết |
| PUT | `/admin/categories/{categoryId}` 🔐 | Sửa |
| DELETE | `/admin/categories/{categoryId}` 🔐 | Xóa |

#### Cart (`CartController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/cart/me` 👤 | Giỏ hàng của tôi |
| POST | `/cart/me/product/{productId}/quantity/{quantity}` 👤 | Thêm sản phẩm |
| PUT | `/cart/me/product/{productId}/quantity/{quantity}` 👤 | Cập nhật số lượng |
| DELETE | `/cart/me/product/{productId}` 👤 | Xóa sản phẩm khỏi giỏ |
| DELETE | `/cart/me` 👤 | Xóa sạch giỏ |
| GET | `/cart/admin/all` 🔐 | Tất cả giỏ hàng |

#### Order (`OrderController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/public/users/{email}/carts/{cartId}/payments/{method}/order` 👤 | Đặt hàng (COD...) |
| GET | `/public/users/{email}/orders` 👤 | Đơn hàng của user |
| GET | `/public/users/{email}/orders/{orderId}` 👤 | Chi tiết đơn |
| PUT | `/admin/users/{email}/orders/{orderId}/orderStatus/{status}` 🔐 | Cập nhật trạng thái |
| POST | `/public/vnpay/create-order` 🔓 | VNPay tạo order PENDING |
| POST | `/public/vnpay/confirm` 🔓 | VNPay xác nhận thanh toán |
| GET | `/orders/me` 👤 | Đơn của tôi (+ `?status=`) |
| GET | `/orders/me/{orderId}` 👤 | Chi tiết đơn của tôi |
| PUT | `/orders/{orderId}/address` 👤 | Cập nhật địa chỉ giao |

#### Review (`ReviewController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/reviews/product/{productId}` 🔓 | Đánh giá theo sản phẩm |
| POST | `/reviews` 👤 | Tạo đánh giá (rating, content) |
| POST | `/reviews/{reviewId}/images` 👤 | Upload ảnh đánh giá |
| PUT | `/reviews/{reviewId}` 👤 | Sửa đánh giá |
| GET | `/reviews/image/{fileName}` 🔓 | Ảnh đánh giá |
| GET | `/reviews/admin` 🔐 | Tất cả đánh giá |
| GET | `/reviews/admin/{reviewId}` 🔐 | Chi tiết đánh giá |
| PUT | `/reviews/admin/{reviewId}` 🔐 | Admin phản hồi (`{adminReply}`) |

#### Shipping (`ShippingController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/public/shipping/calculate` 🔓 | Tính phí ship. Body `{shippingCity}` → giả lập khoảng cách: HCM 3km, Hà Nội 8km, khác 12km |

#### User (`UserController` + `AdminUserController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/public/users/{userId}` 🔓 | Thông tin user |
| PUT | `/public/users/{userId}` 🔓 | Cập nhật user |
| GET | `/users/me` 👤 | Profile của tôi (từ JWT) |
| GET | `/users` 🔐 | Danh sách user (React Admin: page/perPage/sortBy/order) |
| GET | `/users/{userId}` 🔐 | Chi tiết user |
| PUT | `/users/{userId}` 🔐 | Cập nhật user (AdminUpdateUserDTO) |
| DELETE | `/users/{userId}` 🔐 | Xóa user |
| PUT | `/admin/users/{userId}/status` 🔐 | Khóa/mở (`?enabled=`) |
| PUT | `/admin/users/{userId}/role` 🔐 | Đổi vai trò (`?roleName=`) |

#### Address (`AddressController` - admin)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/admin/address` 🔐 | Tạo địa chỉ |
| GET | `/admin/addresses` 🔐 | Danh sách |
| GET | `/admin/addresses/{addressId}` 🔐 | Chi tiết |
| PUT | `/admin/addresses/{addressId}` 🔐 | Sửa |
| DELETE | `/admin/addresses/{addressId}` 🔐 | Xóa |

#### Admin Order & Cart
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/admin/orders` 🔐 | Danh sách đơn (sortBy/sortOrder) |
| GET | `/admin/orders/{orderId}` 🔐 | Chi tiết đơn |
| PUT | `/admin/orders/{orderId}/status` 🔐 | Cập nhật trạng thái (`{"status":"..."}`) |
| GET | `/admin/carts` 🔐 | Danh sách giỏ |
| GET | `/admin/carts/{cartId}` 🔐 | Chi tiết giỏ |
| GET | `/admin/carts/user/email/{email}` 🔐 | Giỏ theo email |
| DELETE | `/admin/carts/{cartId}` 🔐 | Xóa giỏ |

#### AI Context (`AiController`)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/public/ai/context/products` 🔓 | Danh sách sản phẩm chuẩn cho AI (`{categories, products}`) |
| GET | `/public/ai/context/cart/{email}` 👤 | Giỏ hàng của user cho AI |

### 4.4. Phân quyền (SecurityConfig)

| Nhóm | Đường dẫn |
|------|-----------|
| **Public** | `/api/public/**`, `/api/login`, `/api/admin/login`, `/api/register/**`, `/v3/api-docs/**`, `/swagger-ui/**`, `/api/reviews/product/**`, `/api/reviews/image/**` |
| **User/Admin** | `/api/cart/**`, `/api/users/**`, `/api/orders/me/**`, `/api/reviews/**` |
| **Admin** | `/api/users/**`, `/api/admin/**` |

- JWT chứa claim `roles` (vd `ROLE_USER`, `ROLE_ADMIN`)
- App tự seed 2 role khi khởi động: `ADMIN_ID=101`, `USER_ID=102` (file `JavaAppApplication.java`)

### 4.5. Cấu hình (`application.properties`)

```properties
server.port=8080
spring.datasource.url=jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:android2}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:}
spring.jpa.hibernate.ddl-auto=update
project.image=uploads
jwt.secret=java_spring_security_jwt_secret_key_2025
jwt_expiration_ms=18000000
spring.servlet.multipart.max-file-size=10MB
springdoc.swagger-ui.path=/swagger-ui.html
```

- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`

---

## 🖥 5. Admin Web (`my-admin/`)

### 5.1. Công nghệ
- **React Admin 5.13** (thư viện admin framework)
- React 19, Vite 6, TypeScript 5, **MUI 7** (`@mui/material`, `@mui/icons-material`)
- Axios, jwt-decode, react-router 7

### 5.2. Cấu trúc & Resource
- `src/dataProvider.ts` - Custom DataProvider map React Admin → Backend API (kèm mapping `id` theo `userId/productId/categoryId/orderId/cartId/reviewId`)
- `src/authProvider.ts` - Xác thực qua `/api/admin/login`, token lưu key `admin-jwt-token`
- `src/httpClient.ts` - Axios instance tự gắn Bearer token

| Resource | Trang | Chức năng |
|----------|-------|-----------|
| `categories` | List/Create/Edit | Quản lý danh mục |
| `products` | List/Create/Edit + `ProductImageUpdate` | Quản lý sản phẩm, cập nhật ảnh |
| `carts` | List/Show | Xem giỏ hàng |
| `orders` | List/Show | Đơn hàng, đổi trạng thái (`PUT /admin/orders/{id}/status`) |
| `reviews` | List/Show/Edit | Đánh giá, admin phản hồi |
| `users` | List/Edit | Quản lý người dùng |

**Scripts**: `npm run dev` (Vite dev, port 5173), `npm run build`, `npm run type-check`, `npm run lint`, `npm run format`.

---

## 💳 6. Cổng thanh toán VNPay (`vnpay/`)

### 6.1. Công nghệ
Node.js + **Express 5**, thư viện **`vnpay` 2.4.4**, **ngrok** (public URL), dotenv, axios, cors, crypto, moment, qs.

### 6.2. Cấu hình (`.env`)
```
VNP_TMN_CODE=PG17BXVA
VNP_HASH_SECRET=TM0R5W6UBQ3V8YDT6OOQI99NE6V24QTA
VNP_URL=https://sandbox.vnpayment.vn/payment2/vpcpay.html
```

### 6.3. API
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/create-payment` | Nhận `{amount, cartId, email, returnUrl, payload}` → gọi Spring tạo order PENDING → build payment URL → trả `{url}` |
| GET | `/vnpay-return` | VNPay redirect về đây → verify chữ ký → gọi Spring `/public/vnpay/confirm` → redirect về app |

**Luồng txnRef**: `{cartId}_{timestamp}_{base64(returnUrl)}` → Node parse lại khi callback để redirect đúng.

**Redirect kết quả:**
- Thành công: `appbanhang://success?status=success&cartId=..&total=..`
- Thất bại: `appbanhang://payment-failed?reason=failed&cartId=..`
- Sai chữ ký: `{returnUrl}?status=invalid-signature`

> `SERVER_IP = "10.175.159.82"` được hardcode trong `server.js` - phải sửa theo IP máy thật. Chạy: `node server.js` (port 3000).

---

## 🤖 7. Chatbot AI (`AI-Gemini/`)

### 7.1. Công nghệ
Python + **Flask**, **flask-cors**, **google-genai** (Google Gemini 2.5 Flash), requests.

### 7.2. API
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/ask` | Nhận `{message, email?}` → lấy context sản phẩm + giỏ hàng từ Java → build prompt → gọi Gemini → trả `{status, data: {answer, products[]}}` |

**Quy tắc prompt**: chỉ trả JSON hợp lệ, không markdown, **không tự tạo productId** (phải lấy từ danh sách sản phẩm thật), trả `products = []` nếu không có sản phẩm phù hợp.

- Context sản phẩm: `GET http://localhost:8080/api/public/ai/context/products`
- Context giỏ hàng: `GET http://localhost:8080/api/public/ai/context/cart/{email}`
- Chạy: `python gemini.py` (port 5000)

---

## 🚀 8. Hướng dẫn cài đặt & chạy

> **Thứ tự khởi động**: Backend → VNPay → AI → Mobile / Admin

### Bước 1: Backend (`java/`)
1. Cài **JDK 21** và **Maven**
2. Cài **MySQL**, tạo database `android2`
3. (Tùy chọn) Đặt biến môi trường: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
4. Chạy:
```bash
cd java
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```
5. Kiểm tra: Swagger tại `http://localhost:8080/swagger-ui.html`

### Bước 2: Cổng VNPay (`vnpay/`)
1. Sửa `SERVER_IP` trong `server.js` = IP máy của bạn
2. Kiểm tra `.env` có đủ 3 biến VNP
3. Chạy:
```bash
cd vnpay
npm install
node server.js
```

### Bước 3: Chatbot AI (`AI-Gemini/`)
1. Cài Python + pip
2. Chạy:
```bash
cd AI-Gemini
pip install flask flask-cors google-genai requests
python gemini.py
```

### Bước 4: Mobile App (`app-BanHang/`)
1. Cài Node.js (bản LTS)
2. Sửa các IP trong `services/` (xem mục 3.4):
   - `api.ts` → IP Backend
   - `ai.api.ts` → IP máy AI
   - `vnpay.api.ts` → IP máy VNPay
3. Chạy:
```bash
cd app-BanHang
npm install
npx expo start
```
4. Quét QR bằng **Expo Go** hoặc bấm `a` chạy Android emulator

### Bước 5: Admin Web (`my-admin/`)
```bash
cd my-admin
npm install
npm run dev
```
Mở `http://localhost:5173`, đăng nhập bằng tài khoản **ADMIN**.

---

## ⚙️ 9. Cấu hình & Biến môi trường tổng hợp

| Nơi | Biến | Giá trị mặc định | Ý nghĩa |
|-----|------|------------------|---------|
| `java/application.properties` | `DB_HOST/DB_PORT/DB_NAME` | localhost:3306/android2 | Kết nối MySQL |
| | `DB_USERNAME/DB_PASSWORD` | root/(trống) | Tài khoản MySQL |
| | `jwt.secret` | java_spring_security_jwt_secret_key_2025 | Khóa ký JWT |
| | `jwt_expiration_ms` | 18000000 (5h) | Hạn token |
| | `project.image` | uploads | Thư mục lưu ảnh |
| `vnpay/.env` | `VNP_TMN_CODE` / `VNP_HASH_SECRET` / `VNP_URL` | (sandbox) | Thông tin tài khoản VNPay |
| `vnpay/server.js` | `SERVER_IP` | 10.175.159.82 | IP máy chủ (cả Spring & mobile) |
| `app-BanHang/services/*` | `BASE_URL`, `AI_BASE_URL`, VNPay BASE | 10.175.159.82 / 192.168.226.1 | IP các server |
| `my-admin/src/httpClient.ts` | `API_URL` | http://localhost:8080/api | Backend API |

---

## ⚠️ 10. Lưu ý vận hành & xử lý sự cố

1. **IP LAN là điểm yếu nhất**: Backend bind `0.0.0.0:8080` (chạy được trên mạng LAN), nhưng IP `10.175.159.82` hardcode ở **mobile services** + **server.js** + `vnpay` + **AI Flask** (`localhost:8080`). Khi đổi máy phải sửa đồng bộ ở cả 4 chỗ, hoặc dùng **ngrok/Cloudflare tunnel** cho 3 server.
2. **Luồng VNPay phải đúng thứ tự**: App → Node tạo link → Spring `create-order` → VNPay → callback Node → Spring `confirm`. Thiếu một bước sẽ không ghi nhận thanh toán.
3. **JWT 2 loại**: token user (chỉ `ROLE_USER`) lấy từ `/api/login` hoặc `/api/public/register`; token admin lấy từ `/api/admin/login`. Dùng nhầm sẽ bị 403.
4. **Swagger là nơi test API nhanh nhất**: mở `/swagger-ui.html`, bấm Authorize dán token.
5. **Ảnh sản phẩm**: lưu trong thư mục `java/uploads/`, truy cập qua `/api/public/products/image/{fileName}`.
6. **AI có thể bịa productId**: app đã lọc `typeof productId === "number"` và prompt chặn AI tự tạo id - không thêm sản phẩm thủ công ngoài danh sách trả về.
7. **DevTools tự reload**: `spring-boot-devtools` bật sẵn ở backend.

---

*Hết tài liệu. Chúc bạn chạy thành công hệ thống Android2! 🚀*
