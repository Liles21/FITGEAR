# FitGear - Web-Based Online Gym Equipment Shopping System

A complete full-stack e-commerce web application built with **Laravel 8** (Backend API) and **React** (Frontend) with modern responsive UI.

## 🎯 Features

### 👤 Customer Features
- **User Authentication**: Register, Login, Logout with token-based auth (Laravel Sanctum)
- **Profile Management**: Update personal information, phone, and address
- **Product Browsing**: View products with filtering by category, price range, and stock availability
- **Shopping Cart**: Add/remove items, update quantities, auto-calculated totals
- **Order Management**: Place orders, view order history, track order status
- **Payment Methods**: Cash on Delivery (COD) option available

### 🔐 Security & Access Control
- **Role-based Access Control**: Admin and Customer roles
- **Protected Routes**: Middleware protection on protected endpoints
- **Token-based Authentication**: Using Laravel Sanctum for API security

### 🛒 E-Commerce Features
- **Product Catalog**: Browse gym equipment across categories
- **Categories**: Strength Equipment, Cardio Equipment, Fitness Accessories
- **Product Details**: Include images, descriptions, specifications, and stock info
- **Shopping System**: Cart management with real-time totals
- **Order System**: Complete checkout process with shipping and billing addresses
- **Automatic Calculations**: Tax (10%) and fixed shipping costs ($50)

### 🛠️ Admin Panel
- **Product Management**: Create, Read, Update, Delete products
- **Category Management**: Manage product categories
- **Order Management**: View and update order statuses
- **Dashboard**: View sales statistics and key metrics
- **Sales Reports**: Monthly sales data visualization

## 📁 Project Structure

```
fitgear/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── ProductController.php
│   │   │   │   ├── CategoryController.php
│   │   │   │   ├── CartController.php
│   │   │   │   ├── OrderController.php
│   │   │   │   └── Admin/
│   │   │   └── Kernel.php
│   │   └── Middleware/
│   │       └── AdminMiddleware.php
│   └── Models/
│       ├── User.php
│       ├── Product.php
│       ├── Category.php
│       ├── Cart.php
│       ├── CartItem.php
│       ├── Order.php
│       └── OrderItem.php
├── database/
│   ├── migrations/
│   └── seeders/
├── resources/
│   ├── js/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   └── Loading.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── OrderHistory.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Admin/
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── productService.js
│   │   │   ├── cartService.js
│   │   │   ├── orderService.js
│   │   │   └── adminService.js
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   └── styles/
│   └── sass/
│       └── app.scss
└── routes/
    └── api.php
```

## 🚀 Installation & Setup

### Prerequisites
- PHP 8.0+
- Composer
- Node.js & npm
- MySQL 5.7+ (or MariaDB)
- XAMPP or similar local server

### Step 1: Clone & Setup Backend

```bash
# Navigate to project directory
cd fitgear

# Install PHP dependencies
composer install

# Create .env file from example
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database in .env
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=fitness
# DB_USERNAME=root
# DB_PASSWORD=
```

### Step 2: Database Setup

```bash
# Run migrations
php artisan migrate

# Seed sample data
php artisan db:seed
```

This creates:
- Tables for users, products, categories, carts, orders, etc.
- **Admin account**: admin@fitgear.com / password123
- **Sample customers**: customer1@fitgear.com ... customer5@fitgear.com
- **Sample products & categories** for testing

### Step 3: Frontend Setup

```bash
# Install npm dependencies
npm install

# Install required packages
npm install react react-router-dom axios
npm install -D sass

# Build frontend assets
npm run dev

# Or for production build
npm run prod

# For development with hot reload
npm run watch
```

### Step 4: Run the Application

```bash
# Start Laravel development server
php artisan serve

# This will run on http://localhost:8000
```

Access the application at `http://localhost:8000`

## 🔑 Test Accounts

### Admin Account
- **Email**: admin@fitgear.com
- **Password**: password123

### Customer Accounts
- **Email**: customer1@fitgear.com to customer5@fitgear.com
- **Password**: password123 (for all)

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - List products (with filters)
- `GET /api/products/{id}` - Get product details
- `GET /api/categories` - List categories
- `GET /api/categories/{id}` - Get category details

### Cart (Protected)
- `GET /api/cart` - Get cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/items/{id}` - Update cart item
- `DELETE /api/cart/items/{id}` - Remove cart item

### Orders (Protected)
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{id}` - Get order details
- `POST /api/orders/checkout` - Create order
- `POST /api/orders/{id}/confirm-payment` - Confirm payment

### Admin Routes (Protected, Admin only)
- `GET /api/admin/products` - List products
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/{id}` - Update product
- `DELETE /api/admin/products/{id}` - Delete product
- `GET /api/admin/categories` - List categories
- `POST /api/admin/categories` - Create category
- `PUT /api/admin/categories/{id}` - Update category
- `DELETE /api/admin/categories/{id}` - Delete category
- `GET /api/admin/orders` - List orders
- `GET /api/admin/orders/{id}` - Get order details
- `PUT /api/admin/orders/{id}/status` - Update order status
- `GET /api/admin/dashboard/stats` - Get dashboard stats

## 🎨 Frontend Pages

- **Home** (`/`) - Welcome page with featured products
- **Products** (`/products`) - Product listing with filters
- **Product Detail** (`/products/:id`) - Single product view
- **Cart** (`/cart`) - Shopping cart review
- **Checkout** (`/checkout`) - Order placement
- **Order History** (`/orders`) - User's orders
- **Order Detail** (`/orders/:id`) - Order details
- **Profile** (`/profile`) - User profile management
- **Login** (`/login`) - User authentication
- **Register** (`/register`) - New user registration
- **Admin Dashboard** (`/admin`) - Admin overview
- **Admin Products** (`/admin/products`) - Product management
- **Admin Categories** (`/admin/categories`) - Category management
- **Admin Orders** (`/admin/orders`) - Order management

## 🔧 Technology Stack

### Backend
- Laravel 8.x
- PHP 8.x
- MySQL Database
- Laravel Sanctum (Authentication)
- RESTful API architecture

### Frontend
- React 18.x
- React Router (Navigation)
- Axios (HTTP client)
- SASS/SCSS (Styling)
- Context API (State management)

### Development
- Composer
- NPM/Webpack
- Laravel Mix

## 🛡️ Security Features

- Password hashing with bcrypt
- Token-based authentication (Sanctum)
- CSRF protection (web routes)
- SQL injection prevention (Eloquent ORM)
- XSS prevention (React escaping)
- Role-based access control (Admin middleware)
- Protected API routes

## 📝 Notes

1. **Payment Processing**: Currently supports Cash on Delivery (COD). Credit card integration can be added with Stripe or similar providers
2. **Image Uploads**: The structure supports image uploads; configure storage in `.env`
3. **Email Notifications**: Email configuration in `.env` for order confirmations
4. **CORS**: Enabled in `config/cors.php` for API access from React frontend
5. **Rate Limiting**: Available on API routes for protection

## 🔄 Common Issues & Solutions

### Port Already in Use
```bash
# Change the port
php artisan serve --port=8001
```

### Database Connection Error
- Verify MySQL is running
- Check `.env` database credentials
- Ensure `fitness` database exists

### Frontend Not Compiling
```bash
npm install
npm run dev
```

### Clearing Application Cache
```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
```

##upgrade Dependencies
```bash
composer update
npm update
```

## 📚 Additional Resources

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Sanctum Authentication](https://laravel.com/docs/sanctum)

## 📄 License

This project is created for educational purposes.

## 👨‍💻 Development

To contribute to this project:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

---

**FitGear - Your Ultimate Online Gym Equipment Shopping Destination!** 💪🏋️
