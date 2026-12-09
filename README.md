
# ReWear – Second-Hand Fashion Marketplace

BINF503 – Electronic Business Development  
Team 31 | Tutorial T2  
Teaching Assistant: Omar Alaa

## 1. Team

| Name | Student ID | Tutorial | GitHub Username |
|---|---|---|---|
| Adham Magdy Mohamed Elokaby | 16007672 | T2 | adhammagdy711-afk |
| Aley Essam Adly Mohamed Haddad | 13005498 | T2 | Aley-2005 |
| Gasser Sayed Mohamed Helmy Sayed Salam | 16002298 | T2 | gassersayedmohamed1-hub |
| Marwan Ibrahim Mohamed Shehabeldin Arafa | 14003376 | T2 | marwanshehab |

## 2. The Idea

ReWear is a second-hand fashion marketplace that allows users 
to buy and sell pre-owned clothing, shoes, bags and accessories.

The platform addresses the problem of clothing waste and the 
high cost of purchasing new fashion items. It provides an 
accessible marketplace where users can sell unwanted items 
and purchase affordable second-hand products.

ReWear encourages sustainable consumption by extending the 
life cycle of fashion products.

## 3. Product Scope

### 3.1 The Full Product

The full product is an online marketplace that connects 
buyers and sellers of second-hand fashion items.

Users can:

- Register and log into their accounts.
- Browse available fashion products.
- Create and manage their own listings.
- Purchase products using cash on delivery.
- Manage purchases and sales.
- Track order statuses.
- Review completed purchases.
- View customer reviews and average ratings.

Future improvements could include online payments, direct 
messaging, delivery tracking, wishlists and image uploads.

### 3.2 Implemented Use Cases

#### UC1 – User Registration and Authentication

Users can create an account, log in, view their profile 
and log out.

Passwords are hashed using bcrypt, and authentication 
is managed using JSON Web Tokens (JWT).

Protected pages and API endpoints require authentication.

Database operations:
- Create a user account.
- Read user information.
- Validate login credentials.

Database model: User.

#### UC2 – Product Listing Management

Authenticated users can create, edit and delete their own 
product listings.

Each listing includes a title, description, category, 
condition, price and optional size, brand and image URL.

Users can browse available listings and view product details.

Database operations:
- Create product listings.
- Read product listings.
- Update existing listings.
- Delete eligible listings.

Database models: Product, User.

#### UC3 – Purchase and Order Management

Authenticated buyers can purchase available products using 
cash on delivery.

The system reserves products when orders are created to 
prevent multiple buyers from purchasing the same item.

Sellers can confirm and complete orders. Buyers can cancel 
pending orders and delete cancelled orders.

Order statuses:
- Pending
- Confirmed
- Completed
- Cancelled

Product statuses:
- Available
- Reserved
- Sold

Database operations:
- Create orders.
- Read purchases and sales.
- Update order and product statuses.
- Delete cancelled orders.

Database models: Order, Product, User.

#### UC4 – Review and Rating Management

Buyers can leave reviews for completed purchases.

Each review contains a rating between one and five stars 
and a written comment.

Users can edit and delete their own reviews. The system 
prevents duplicate reviews for the same order.

Product and seller rating summaries are calculated from 
stored reviews.

Database operations:
- Create reviews.
- Read reviews and rating summaries.
- Update reviews.
- Delete reviews.

Database models: Review, Order, Product, User.

## 4. Who Owns What

| Member | Use Case | Responsibility |
|---|---|---|
| Adham Magdy | UC1 | Authentication, user management, initial project setup and integration |
| Aley Haddad | UC2 | Product listings and listing management |
| Gasser Sayed | UC3 | Purchasing, order management and product status updates |
| Marwan Shehabeldin | UC4 | Reviews, ratings and review management |

Each team member implemented the frontend and backend 
components of their assigned use case.

The individual use cases were developed on separate 
branches and integrated into one application.

## 5. Data Model

The application uses MongoDB Atlas and Mongoose.

### User

File: backend/models/User.js

```javascript
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
);
```

### Product

File: backend/models/Product.js

```javascript
const productSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxlength: [120, "Title cannot exceed 120 characters"]
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            maxlength: [5000, "Description cannot exceed 5000 characters"]
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            enum: ["Clothing", "Shoes", "Bags", "Accessories"]
        },
        size: {
            type: String,
            trim: true,
            maxlength: 50
        },
        brand: {
            type: String,
            trim: true,
            maxlength: 100
        },
        condition: {
            type: String,
            required: [true, "Condition is required"],
            enum: ["Like New", "Very Good", "Good", "Fair"]
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            validate: {
                validator: (value) =>
                    Number.isFinite(value) && value > 0,
                message: "Price must be greater than zero"
            }
        },
        imageUrl: {
            type: String,
            trim: true,
            default: "",
            validate: {
                validator: function (value) {
                    if (!value) return true;

                    try {
                        const url = new URL(value);
                        return ["http:", "https:"].includes(url.protocol);
                    } catch {
                        return false;
                    }
                },
                message: "Image URL must be a valid HTTP or HTTPS URL"
            }
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["Available", "Reserved", "Sold"],
            default: "Available"
        }
    },
    { timestamps: true }
);
```

### Order

File: backend/models/Order.js

```javascript
const orderSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product is required"]
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Buyer is required"]
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Seller is required"]
        },
        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: [0, "Total price cannot be negative"]
        },
        shippingAddress: {
            type: String,
            required: [true, "Shipping address is required"],
            trim: true,
            minlength: [10, "Shipping address must be at least 10 characters"],
            maxlength: [300, "Shipping address must be at most 300 characters"]
        },
        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            match: [/^\+?[0-9]{10,15}$/, "Please enter a valid phone number"]
        },
        paymentMethod: {
            type: String,
            enum: ["Cash on Delivery"],
            default: "Cash on Delivery"
        },
        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

orderSchema.index({ buyer: 1, createdAt: -1 });
orderSchema.index({ seller: 1, createdAt: -1 });
```

### Review

File: backend/models/Review.js

```javascript
const reviewSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Product is required"]
        },
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: [true, "Order is required"],
            unique: true
        },
        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Reviewer is required"]
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Seller is required"]
        },
        rating: {
            type: Number,
            required: [true, "Rating is required"],
            min: [1, "Rating must be at least 1"],
            max: [5, "Rating must be at most 5"],
            validate: {
                validator: Number.isInteger,
                message: "Rating must be a whole number"
            }
        },
        comment: {
            type: String,
            required: [true, "Comment is required"],
            trim: true,
            maxlength: [500, "Comment must be at most 500 characters"]
        }
    },
    { timestamps: true }
);

reviewSchema.index({ product: 1, createdAt: -1 });
reviewSchema.index({ seller: 1, createdAt: -1 });
reviewSchema.index({ reviewer: 1, createdAt: -1 });
```

### Database Relationships

- A User can create multiple Products.
- A User can purchase multiple Products through Orders.
- A User can receive multiple Orders as a seller.
- A Product can have multiple order records over time.
- An Order references a Product, a buyer and a seller.
- A completed Order can have a maximum of one Review.
- A Review references an Order, Product, reviewer and seller.

## 6. Run It Locally

### Requirements

- Node.js
- npm
- Git
- MongoDB Atlas database

### Clone the Repository

```bash
git clone https://github.com/adhammagdy711-afk/BINF503-Team31.git
cd BINF503-Team31
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using 
`.env.example` as a template.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=3000
```

Environment variables:

| Variable | Purpose |
|---|---|
| MONGODB_URI | Connection string for MongoDB Atlas |
| JWT_SECRET | Secret used to sign and verify authentication tokens |
| PORT | Backend server port |

To generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Ensure the MongoDB Atlas cluster is active and allows 
connections from your current IP address.

Use a MongoDB deployment that supports transactions, 
as order creation and status updates use transactions.

Start the backend:

```bash
npm start
```

The backend runs at:

http://localhost:3000

Health check:

http://localhost:3000/api/health

Expected response:

```json
{"status":"ok"}
```

### Frontend Setup

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the URL displayed in the terminal, normally:

http://localhost:5173

Both the backend and frontend must be running.

### Testing the Application

The application supports starting with an empty database.

1. Register a seller account.
2. Create a product listing.
3. Edit the product information.
4. Register a separate buyer account.
5. Browse listings and purchase a product.
6. Log in as the seller.
7. Confirm and complete the order.
8. Log in as the buyer.
9. Create, edit or delete a review.

Pending orders can also be cancelled by the buyer.
Cancelled orders can be deleted from the buyer's history.

All application data is stored in MongoDB.

### Technologies Used

Frontend:
- React
- Vite
- React Router
- Axios
- CSS

Backend:
- Node.js
- Express.js
- Mongoose
- MongoDB Atlas
- JSON Web Tokens
- bcrypt
- dotenv
- CORS

### Security

- Passwords are hashed using bcrypt.
- Protected routes require authentication.
- Users can only modify records they are authorized to manage.
- Product prices and order relationships are validated on the server.
- Database credentials are stored in environment variables.
- The `.env` file is excluded from version control.

## Repository

https://github.com/adhammagdy711-afk/BINF503-Team31
