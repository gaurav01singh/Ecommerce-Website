# System Architecture & API Contracts (`ARCHITECTURE.md`)

## 1. MongoDB Collections (Mongoose Models)
1. **User:** `name`, `email` (unique), `passwordHash`, `avatar`, `googleId`, `role` (`'user' | 'admin'`), `isVerified` (Boolean), `otpCode`, `otpExpiresAt`, `addresses: [{ label, fullName, phone, street, landmark, city, state, pincode, isDefault }]`, `createdAt`
2. **Category:** `name`, `slug` (unique), `image` (Cloudinary URL), `createdAt`
3. **Product:** `name`, `slug`, `description`, `category` (ref Category), `price`, `oldPrice`, `stock`, `sizes: [String]`, `images: [String]`, `rating` (Number, avg), `numReviews` (Number), `isPopular` (Boolean), `createdAt`
4. **Review:** `product` (ref Product), `user` (ref User), `userName`, `rating` (1-5), `comment`, `createdAt`
5. **Cart:** `user` (ref User, unique), `items: [{ product: ref Product, size, quantity }]`
6. **Wishlist:** `user` (ref User, unique), `products: [ref Product]`
7. **Order:** `user` (ref User), `items: [{ product, name, image, price, size, quantity }]`, `shippingAddress` (Object), `paymentMethod` (`'RAZORPAY' | 'PAYPAL' | 'COD'`), `paymentStatus` (`'PENDING' | 'PAID' | 'FAILED'`), `paymentId`, `totalAmount`, `orderStatus` (`'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled'`), `createdAt`
8. **HomeSlide:** `image`, `title`, `link`, `order`, `createdAt`
9. **Banner:** `image`, `title`, `link`, `section` (`'primary' | 'secondary'`), `createdAt`
10. **Blog:** `title`, `slug`, `image`, `excerpt`, `content`, `createdAt`
11. **SiteSettings:** `logoUrl`, `siteName`, `updatedAt`

## 2. REST API Endpoints (`/api/v1`)
- **Auth:** `POST /auth/register`, `POST /auth/verify-otp`, `POST /auth/resend-otp`, `POST /auth/login`, `POST /auth/google`, `POST /auth/logout`, `GET /auth/me`
- **Users & Addresses:** `GET /users` (Admin), `POST /users/address`, `PUT /users/address/:id`, `DELETE /users/address/:id`
- **Categories:** `GET /categories`, `POST /categories` (Admin), `PUT /categories/:id` (Admin), `DELETE /categories/:id` (Admin)
- **Products:** `GET /products` (supports `?categories=a,b&minPrice=&maxPrice=&minRating=&search=&popular=true`), `GET /products/:id`, `POST /products` (Admin), `PUT /products/:id` (Admin), `DELETE /products/:id` (Admin), `POST /products/bulk-delete` (Admin)
- **Reviews:** `GET /products/:id/reviews`, `POST /products/:id/reviews` (Auth)
- **Cart & Wishlist:** `GET /cart`, `POST /cart`, `PUT /cart/item/:itemId`, `DELETE /cart/item/:itemId`; `GET /wishlist`, `POST /wishlist/toggle`
- **Orders & Payments:** `POST /orders/razorpay/create`, `POST /orders/razorpay/verify`, `POST /orders/paypal/create`, `POST /orders/paypal/capture`, `POST /orders/cod`, `GET /orders/my-orders`, `GET /orders` (Admin), `PATCH /orders/:id/status` (Admin)
- **CMS & Settings:** `/slides`, `/banners`, `/blogs`, `/settings/logo`, `GET /admin/analytics` (KPI counts + monthly sales/users)

