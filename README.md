# Store Manager Dashboard

A React and TypeScript dashboard for store operations. It provides authenticated dashboard pages for product catalog management, user administration, order and cart review, and sales statistics.

The application uses Fake Store API for supported upstream data and Mock Service Worker (MSW) handlers to fall back to seeded, in-memory data when a live request fails. Some dashboard features, including orders and returns, are intentionally driven by local mock data and browser storage.

## Features

- **Authentication:** sign in with Fake Store API users, a persisted browser session, protected dashboard routes, and role-aware user actions. Signup and forgot-password are UI flows only; the API does not support account signup, and password recovery is not implemented.
- **Products:** browse, search, filter, paginate, add, edit, delete, and duplicate catalog items; upload product images.
- **Users:** view user KPIs, search and filter the user list, and create, edit, suspend, unsuspend, delete, and export users.
- **Orders and carts:** review seeded and locally created orders, filter and search orders, inspect pending carts and returns, create orders from carts, and export data.
- **Statistics:** view date-range metrics, revenue and order trends, category distribution, and recent activity; export a report.

## Tech stack

- React 19, TypeScript, and Vite
- React Router for navigation and protected routes
- TanStack Query for API query and mutation state
- Zustand with browser `localStorage` persistence for selected local state
- MSW for live-first API fallback
- React Hook Form and Zod for forms and validation
- Tailwind CSS for styling
- Vitest for tests

## Requirements and setup

- Node.js compatible with the project toolchain
- pnpm

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

MSW starts in [`src/main.tsx`](src/main.tsx) before the React application renders.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Vite development server |
| `pnpm build` | Type-check and create a production build |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | Run ESLint |
| `pnpm test:run` | Run the Vitest suite once |
| `pnpm test` | Run Vitest in watch mode |

## Demo access

The dashboard uses publicly available test credentials from the users endpoint of [Fake Store API](https://fakestoreapi.com/) for authentication.

To explore the dashboard, use:

- **Username:** `donero`
- **Password:** `ewedon`

These are shared API test credentials, not private application credentials.

## Application navigation

Routes are declared in [`src/routes/AppRoutes.tsx`](src/routes/AppRoutes.tsx). Authentication pages are public; the statistics, users, products, and orders pages are nested under the protected application layout.

| Page | Route | Main responsibilities |
| --- | --- | --- |
| Login | `/login` | Authenticate a user |
| Sign up | `/sign-up` | Signup UI; Fake Store API does not support account creation |
| Forgot password | `/forgot-password` | UI only; password recovery is not implemented |
| Statistics | `/statistics` | Metrics, charts, activity, report export |
| Users | `/users` | User directory and administration |
| Products | `/products` | Product catalog management |
| Orders & carts | `/orders` | Orders, pending carts, and returns |

[`AppLayout`](src/layout/AppLayout.tsx) provides the sidebar, top navigation, and shared page layout for protected pages.

## Feature implementation guide

### Authentication and access

- [`AuthProvider`](src/context/auth/AuthProvider.tsx) restores the session from `localStorage`, exposes login state, and clears cached query data on logout.
- [`authService`](src/services/auth.service.ts) authenticates against Fake Store API users. The API does not support signup, so the signup screen is not a working account-creation flow. Forgot-password is a UI-only screen with no recovery backend.
- [`ProtectedRoute`](src/routes/ProtectedRoutes.tsx) guards the dashboard routes.
- User administration actions also check the current user's role and status in their mutation hooks and page handlers.
- The MSW [`userHandlers`](src/mock/handlers/user.handlers.ts) try the live API first, then use mock users and local in-memory mutations when the upstream request fails.

### Products

The product feature separates the page and modals, React Query hooks, API orchestration, persisted local overrides, and product utilities.

1. [`ProductPage`](src/pages/products/ProductPage.tsx) loads the catalog with [`useDashboardProducts`](src/hooks/products/queries/useDashboardProducts.ts) and passes the results to the table and modals.
2. [`productService`](src/services/product.service.ts) fetches and enriches products. The dashboard query stores fetched products under `PRODUCT_KEYS.all`.
3. [`reconcileProducts`](src/utils/products/productReconciler.ts) combines server products with locally created products and edits, and excludes deleted IDs. A local product takes precedence if IDs collide.
4. Create requests reserve a new ID in [`useProductStore`](src/store/useProductStore.ts) before the request completes, preventing overlapping creates from taking the same ID. The allocator considers the fetched catalog, local creations, deleted IDs, and its persisted high-water mark.
5. Duplicate requests generate a unique copy title and use the same creation flow. Locally uploaded images are stored in IndexedDB by [`productImageStorage`](src/storage/productImageStorage.ts); products retain a local image reference.
6. Edits and deletions of locally created products are handled locally rather than sent to Fake Store API. Server-backed products use the API.

Product-specific form rules are in [`src/validationSchema/products`](src/validationSchema/products), product UI is in [`src/components/products`](src/components/products), and shared domain types are in [`src/types/products`](src/types/products).

### Users

- [`UsersPage`](src/pages/users/UsersPage.tsx) coordinates the directory, KPI cards, search/role filters, user actions, and CSV export.
- [`useDashboardUsers`](src/hooks/users/useDashboardUsers.ts) loads users through TanStack Query. [`userService`](src/services/user.service.ts) maps API users into dashboard users with dashboard-specific roles, status, avatar, and activity fields.
- Create, edit, suspend, unsuspend, and delete operations are managed by hooks in [`src/hooks/users`](src/hooks/users). Mutations update the query cache optimistically where applicable and report errors through toasts.
- User mock data and live-first fallback routes are in [`src/mock/data/users.mock.data.ts`](src/mock/data/users.mock.data.ts) and [`src/mock/handlers/user.handlers.ts`](src/mock/handlers/user.handlers.ts).

### Orders, pending carts, and returns

- [`OrderPage`](src/pages/order/OrderPage.tsx) combines the order table and cards with tabs for orders, pending carts, and returns.
- Orders are assembled by [`useAllOrders`](src/hooks/orders/useAllOrders.ts) from seed data, locally created orders, and locally cancelled IDs. [`useOrderStore`](src/store/useOrderStore.ts) persists created and cancelled order state in `localStorage`.
- [`useOrdersView`](src/hooks/orders/useOrdersView.ts) reads search, status, date range, tab, and pagination state from the URL and applies filtering, searching, sorting, and pagination.
- Pending carts are fetched through [`usePendingCarts`](src/hooks/carts/usePendingCarts.ts). [`pendingCartsService`](src/services/pendingCarts.service.ts) combines carts, users, and products to build the dashboard view.
- The returns page currently uses the seeded return data in [`src/mock/data/returns.mock.data.ts`](src/mock/data/returns.mock.data.ts).
- Order utilities for filtering, identifiers, stock, and CSV export are in [`src/utils/orders`](src/utils/orders).

### Statistics

- [`StatisticsPage`](src/pages/statistics/StatisticsPage.tsx) presents metric cards, charts, recent activities, a date-range selector, and report export.
- [`useDashboardStatistics`](src/hooks/statistics/useDashboardStatistics.ts) combines the product and user queries with the orders view. It derives statistics locally rather than requesting a separate statistics endpoint.
- Calculations and transformations are separated into [`src/services/statistics`](src/services/statistics): metrics, revenue timeline, category distribution, and recent activity.
- Date filtering and report export are handled by utilities under [`src/utils`](src/utils).

## API and mock fallback

API clients are in [`src/api`](src/api), with a shared Axios client configured for Fake Store API. MSW starts in the browser and registers handlers from [`src/mock/handlers/index.ts`](src/mock/handlers/index.ts). The handlers use [`fetchWithTimeout`](src/mock/utils/fetchWithTimeout.ts) to try the upstream API before returning their fallback response.

| Handler | Coverage | Fallback behavior |
| --- | --- | --- |
| [`product.handlers.ts`](src/mock/handlers/product.handlers.ts) | Product list, detail, categories, category list, create, update, delete | Seed products with in-memory mutations |
| [`user.handlers.ts`](src/mock/handlers/user.handlers.ts) | Login and user list, detail, create, update, delete | Seed users with in-memory mutations |
| [`carts.handler.ts`](src/mock/handlers/carts.handler.ts) | Cart list | Seed cart list |

Unmatched requests are configured to bypass MSW. Orders, returns, and statistics are currently assembled from local mock data and application state rather than having dedicated Fake Store API endpoints.

## Project layout

```text
src/
  api/                HTTP clients
  components/         Shared and feature UI
  constants/          Feature defaults and options
  context/            React contexts, including authentication
  hooks/              Feature queries, mutations, and view logic
  layout/             Shared application and authentication layouts
  mock/               MSW handlers, seed data, and helpers
  pages/              Route-level screens
  routes/              Route definitions and protection
  services/            API orchestration and domain calculations
  storage/             Browser-backed storage
  store/               Zustand stores for local application state
  types/               Shared TypeScript types
  utils/               Domain utilities and tests
  validationSchema/    Zod form schemas
```

For a feature, a useful review path is: page → components and hooks → service/API or local store → types, validation, and utilities → tests.
