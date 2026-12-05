
import { Link } from "react-router-dom";

function Home() {
    const loggedIn = Boolean(localStorage.getItem("token"));

    return (
        <main className="hero">

            <span className="tag">
                FASHION WITH A SECOND LIFE
            </span>

            <h1 id="project-name">ReWear</h1>

            <h2>Wear it. Share it. ReWear it.</h2>

            <p>
                Discover pre-loved clothing, shoes and accessories.
                Give your wardrobe a second life, find affordable
                fashion and make more sustainable choices.
            </p>

            <div className="hero-buttons">
                {loggedIn ? (
                    <Link className="primary-button" to="/profile">
                        My Profile
                    </Link>
                ) : (
                    <>
                        <Link className="primary-button" to="/register">
                            Join ReWear
                        </Link>

                        <Link className="secondary-button" to="/login">
                            Login
                        </Link>
                    </>
                )}
            </div>

            <div className="fashion-categories">

                <div className="fashion-card">
                    <span>👕</span>
                    <h3>Clothing</h3>
                    <p>Pre-loved everyday fashion</p>
                </div>

                <div className="fashion-card">
                    <span>👟</span>
                    <h3>Shoes</h3>
                    <p>Find your next favorite pair</p>
                </div>

                <div className="fashion-card">
                    <span>👜</span>
                    <h3>Bags</h3>
                    <p>Timeless everyday essentials</p>
                </div>

                <div className="fashion-card">
                    <span>🕶️</span>
                    <h3>Accessories</h3>
                    <p>Complete your personal style</p>
                </div>

            </div>

        </main>
    );
}

export default Home;
