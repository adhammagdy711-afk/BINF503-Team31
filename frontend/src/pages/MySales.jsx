
import { useEffect, useState } from "react";

import api from "../services/api";
import OrderCard from "../components/OrderCard";
import "../styles/orders.css";

const FILTERS = ["All", "Pending", "Confirmed", "Completed", "Cancelled"];

function MySales() {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load orders placed on my items when the page opens
    useEffect(() => {
        const loadSales = async () => {
            try {
                const response = await api.get("/orders/my-sales");
                setOrders(response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Could not load your sales.");
            } finally {
                setLoading(false);
            }
        };

        loadSales();
    }, []);

    const visibleOrders =
        filter === "All" ? orders : orders.filter((order) => order.status === filter);

    // Orders that are waiting for the seller to do something
    const needsAction = orders.filter(
        (order) => order.status === "Pending" || order.status === "Confirmed"
    ).length;

    return (
        <main className="orders-page">
            <div className="orders-container">

                <header className="orders-header">
                    <h1>My Sales</h1>
                    <p>Orders that buyers have placed on your items.</p>
                </header>

                {needsAction > 0 && (
                    <div className="order-message info">
                        You have <strong>{needsAction}</strong> order
                        {needsAction === 1 ? "" : "s"} waiting for you to confirm or complete.
                    </div>
                )}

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

                {loading && <p className="orders-loading">Loading your sales...</p>}

                {!loading && error && (
                    <div className="order-message error">{error}</div>
                )}

                {!loading && !error && orders.length === 0 && (
                    <div className="orders-empty">
                        <h2>No sales yet</h2>
                        <p>When someone buys one of your items, the order will appear here.</p>
                    </div>
                )}

                {!loading && !error && orders.length > 0 && visibleOrders.length === 0 && (
                    <p className="orders-empty">No {filter.toLowerCase()} orders.</p>
                )}

                <div className="orders-list">
                    {visibleOrders.map((order) => (
                        <OrderCard key={order._id} order={order} role="seller" />
                    ))}
                </div>

            </div>
        </main>
    );
}

export default MySales;