# AI Coding Agent Instructions for my-admin

## Project Overview
This is a React Admin dashboard for managing products and categories with JWT authentication. Built with React 19, React Admin v5, Vite, and TypeScript. The backend API runs on `http://localhost:8080`.

## Architecture & Key Components

### Data Flow
1. **Authentication** ([authProvider.ts](../src/authProvider.ts)): JWT tokens stored in localStorage, sent as `Authorization: Bearer {token}` header in all requests
2. **DataProvider** ([dataProvider.ts](../src/dataProvider.ts)): Custom React Admin DataProvider that maps CRUD operations to backend API endpoints
3. **Resources** ([App.tsx](../src/App.tsx)): Two main resources - `categories` and `products` with specialized handling
4. **UI Components** ([components/](../src/components/)): Category and Product CRUD interfaces using React Admin

### Critical Patterns & Gotchas

#### 1. Resource ID Mapping
Different resources use different ID field names. **Always use the mapping in dataProvider.ts**:
- `products` → `productId`
- `categories` → `categoryId`

This mapping is applied when normalizing API responses to ensure consistent `id` field for React Admin.

#### 2. Product-Category Relationship
When creating products, **categoryId is required** and must be passed separately from product data (line ~125 in dataProvider.ts):
```typescript
if (resource === "products") {
    const { categoryId, ...productData } = params.data;
    const url = `${apiUrl}/admin/categories/${categoryId}/products`;
    // products are created under the category endpoint
}
```

#### 3. API Endpoint Structure
- **Public endpoints**: `GET /api/public/{resource}` for list/read operations
- **Admin endpoints**: `POST/PUT/DELETE /api/admin/{resource}` for mutations
- **Special**: Products created via `/api/admin/categories/{categoryId}/products`
- **Image upload**: `PUT /api/admin/products/{id}/image` expects `multipart/form-data`

#### 4. Product Image Handling
- Image field in Product list/edit is read-only (shows image filename)
- Separate dedicated component `ProductImageUpdate` ([ProductImageUpdate.tsx](../src/components/ProductImageUpdate.tsx)) for image uploads
- Uses custom route `/products/:id/update-image` with `e.stopPropagation()` to prevent conflicting with row click
- Image URLs constructed as: `http://localhost:8080/api/public/products/image/{imageName}`

#### 5. CategoryName Denormalization
In Product DTO, `categoryName` is included directly (not just categoryId). The list view displays this denormalized field:
```tsx
<TextField source="categoryName" label="Category" sortable={false} />
```
But edit/create use `categoryId` with `ReferenceInput` to fetch options from categories.

## Developer Workflows

### Build & Run
```bash
npm install           # Install dependencies
npm run dev          # Start dev server (Vite on port 5173 by default)
npm run build        # Production build
npm run type-check   # TypeScript validation
npm run lint         # ESLint with auto-fix
npm run format       # Prettier format
```

### Development Notes
- Backend must be running at `http://localhost:8080` for API calls to work
- JWT tokens expire server-side; logout clears localStorage and returns to login
- React Admin uses `react-router-dom` v7 (hash-based routing) - all navigation uses hash URLs
- CSS module for ProductImageUpdate exists at [css/ProductImageUpdate.css](../src/css/ProductImageUpdate.css)

## Code Style & Conventions
- **TypeScript**: Strict mode enabled, interfaces for API contracts
- **Formatting**: ESLint + Prettier configured
- **React Admin patterns**: Use built-in components (List, Datagrid, SimpleForm, etc.)
- **Error handling**: Try-catch in async data operations; errors rejected as Promise.reject()
- **Vietnamese comments**: Codebase uses Vietnamese in comments; maintain this for consistency
- **localStorage**: Only stores `jwt-token` and `username`

## Common Tasks

### Adding a new CRUD resource
1. Create component in `src/components/{Resource}.tsx` following Product/Category pattern
2. Add `idFieldMapping` entry in dataProvider.ts if ID field differs from "id"
3. Register in App.tsx with `<Resource>` and icon
4. Ensure API endpoints follow `/api/public/{resource}` (GET) and `/api/admin/{resource}` (mutations) pattern

### Modifying product-category relationship
- Product creation: Must pass `categoryId` in SimpleForm with `ReferenceInput`
- Product update: Category can be changed via `ReferenceInput`
- Never create products without categoryId (throws error in dataProvider)

### Adding fields to Product/Category
1. Add `TextInput`/`NumberInput` to SimpleForm in component
2. If read-only in list view, add `TextField` with appropriate source
3. Update backend DTO if field names don't match frontend source names
