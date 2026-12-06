
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import OrderCard from "../components/OrderCard";
import "../styles/orders.css";

const FILTERS = ["All", "Pending", "Confirmed", "Completed", "Cancelled"];

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load my purchases when the page opens
    useEffect(() => {
        const loadOrders = async () => {
            try {
                const response = await api.get("/orders/my-orders");
                setOrders(response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Could not load your orders.");
            } finally {
                setLoading(false);
            }
        };

        loadOrders();
    }, []);

    const visibleOrders =
        filter === "All" ? orders : orders.filter((order) => order.status === filter);

    return (
        <main className="orders-page">
            <div className="orders-container">

                <header className="orders-header">
                    <h1>My Orders</h1>
                    <p>Everything you have bought on ReWear.</p>
                </header>

                <div className="orders-filters">
                    {FILTERS.map((name) => (
                        <button
                            key={name}
                            type="button"
                            className={filter === name ? "active" : ""}
                            onClick={() => setFilter(name)}
                        >
                            {name}
                        </button>
                    ))}
                </div>

                {loading && <p className="orders-loading">Loading your orders...</p>}

                {!loading && error && (
                    <div className="order-message error">{error}</div>
                )}

                {!loading && !error && orders.length === 0 && (
                    <div className="orders-empty">
                        <h2>No orders yet</h2>
                        <p>When you buy an item, it will appear here.</p>
                        <Link to="/" className="order-button">
                            Start shopping
                        </Link>
                    </div>
                )}

                {!loading && !error && orders.length > 0 && visibleOrders.length === 0 && (
                    <p className="orders-empty">No {filter.toLowerCase()} orders.</p>
                )}

                <div className="orders-list">
                    {visibleOrders.map((order) => (
                        <OrderCard key={order._id} order={order} role="buyer" />
                    ))}
                </div>

            </div>
        </main>
    );
}

export default MyOrders;