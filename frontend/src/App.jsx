
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import CreateReview from "./pages/CreateReview";
import EditReview from "./pages/EditReview";
import MyReviews from "./pages/MyReviews";

import "./App.css";

function App() {
    return (
        <BrowserRouter>

            <Navbar />

            <Routes>

                <Route path="/" element={<Home />} />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                {/* UC4 — Reviews */}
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
