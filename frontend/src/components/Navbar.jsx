
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    useLocation();

    const token = localStorage.getItem("token");

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <nav className="navbar">

            <Link to="/" className="brand">
                ReWear
            </Link>

            <div className="nav-links">

                <Link to="/">Home</Link>

                <Link to="/products">
                    Browse Listings
                </Link>

                {token ? (
                    <>
                        <Link to="/products/create">
                            Sell an Item
                        </Link>

                        <Link to="/my-listings">
                            My Listings
                        </Link>

                        <Link to="/my-orders">
                            My Orders
                        </Link>

                        <Link to="/my-sales">
                            My Sales
                        </Link>

                        <Link to="/my-reviews">
                            My Reviews
                        </Link>

                        <Link to="/profile">
                            My Profile
                        </Link>

                        <button
                            type="button"
                            className="logout-button"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="nav-register"
                        >
                            Register
                        </Link>
                    </>
                )}

            </div>
        </nav>
    );
}

export default Navbar;
