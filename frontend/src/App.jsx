
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// UC1 - Authentication
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";

// UC2 - Listings
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import CreateProduct from "./pages/CreateProduct";
import EditProduct from "./pages/EditProduct";
import MyListings from "./pages/MyListings";

// UC3 - Orders
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import MySales from "./pages/MySales";
import OrderDetails from "./pages/OrderDetails";

// UC4 - Reviews
import CreateReview from "./pages/CreateReview";
import EditReview from "./pages/EditReview";
import MyReviews from "./pages/MyReviews";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>

                {/* UC1 - Authentication */}

                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                {/* UC2 - Listings */}

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/products/:id"
                    element={<ProductDetails />}
                />

                <Route
                    path="/products/create"
                    element={
                        <ProtectedRoute>
                            <CreateProduct />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/products/edit/:id"
                    element={
                        <ProtectedRoute>
                            <EditProduct />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-listings"
                    element={
                        <ProtectedRoute>
                            <MyListings />
                        </ProtectedRoute>
                    }
                />

                {/* UC3 - Orders */}

                <Route
                    path="/checkout/:productId"
                    element={
                        <ProtectedRoute>
                            <Checkout />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-orders"
                    element={
                        <ProtectedRoute>
                            <MyOrders />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-sales"
                    element={
                        <ProtectedRoute>
                            <MySales />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/orders/:id"
                    element={
                        <ProtectedRoute>
                            <OrderDetails />
                        </ProtectedRoute>
                    }
                />

                {/* UC4 - Reviews */}

                <Route
                    path="/reviews/create/:orderId"
                    element={
                        <ProtectedRoute>
                            <CreateReview />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reviews/edit/:reviewId"
                    element={
                        <ProtectedRoute>
                            <EditReview />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-reviews"
                    element={
                        <ProtectedRoute>
                            <MyReviews />
                        </ProtectedRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
