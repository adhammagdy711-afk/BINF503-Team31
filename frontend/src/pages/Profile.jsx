
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Profile() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/auth/me");
                setUser(response.data);
            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                } else {
                    setError("Unable to load profile.");
                }
            }
        };

        fetchProfile();
    }, [navigate]);

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    if (!user) {
        return <p className="loading">Loading profile...</p>;
    }

    return (
        <div className="profile-page">
            <div className="profile-card">

                <div className="avatar">
                    {user.name.charAt(0).toUpperCase()}
                </div>

                <h1>Welcome, {user.name}!</h1>

                <p>
                    Your journey towards more sustainable
                    fashion starts here.
                </p>

                <div className="profile-details">

                    <label>Full name</label>
                    <p>{user.name}</p>

                    <label>Email address</label>
                    <p>{user.email}</p>

                    <label>ReWear member since</label>
                    <p>
                        {new Date(user.createdAt).toLocaleDateString()}
                    </p>

                </div>

            </div>
        </div>
    );
}

export default Profile;
