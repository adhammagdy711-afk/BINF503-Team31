
import { Link } from "react-router-dom";

function Home() {
    return (
        <main className="hero">
            <span className="tag">THE STUDENT MARKETPLACE</span>

            <h1 id="project-name">CampusMarket</h1>

            <h2>Buy. Sell. Connect.</h2>

            <p>
                Discover affordable textbooks, electronics,
                stationery and university essentials.
                Built for students, by students.
            </p>

            <div className="hero-buttons">
                <Link className="primary-button" to="/register">
                    Get Started
                </Link>

                <Link className="secondary-button" to="/login">
                    Login
                </Link>
            </div>
        </main>
    );
}

export default Home;
