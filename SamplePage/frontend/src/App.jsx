import { useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import "./App.css";


// ==========================
// NAVBAR
// ==========================

function Navbar() {
    return (
        <nav className="navbar">
            <Link to="/">Register</Link>
            <Link to="/login">Login</Link>
            <Link to="/send-email" className="nav-email-btn">📧 Send Custom Email</Link>
        </nav>
    );
}


// ==========================
// REGISTER PAGE
// ==========================

function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {

            const response = await fetch(
                "http://localhost:5000/api/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                }
            );

            const data = await response.json();
            setLoading(false);

            if (response.ok) {

                setMessage("Registration successful! Welcome email sent.");

                setTimeout(() => {
                    navigate("/login");
                }, 1500);

            } else {
                setMessage(data.message);
            }

        } catch (error) {

            console.error(error);
            setLoading(false);

            setMessage("Server connection failed");
        }
    };


    return (
        <div className="container">

            <div className="card">

                <h1>Create Account</h1>

                <form onSubmit={handleRegister}>

                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Registering & Sending Mail..." : "Register"}
                    </button>

                </form>

                {message && <p className="status-msg">{message}</p>}

                <p>
                    Already have an account?{" "}
                    <Link to="/login">
                        Login
                    </Link>
                </p>

            </div>

        </div>
    );
}


// ==========================
// LOGIN PAGE
// ==========================

function Login() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [message, setMessage] = useState("");


    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });

    };


    const handleLogin = async (e) => {

        e.preventDefault();

        try {

            const response = await fetch(
                "http://localhost:5000/api/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                }
            );

            const data = await response.json();

            if (response.ok) {

                navigate("/welcome", {
                    state: {
                        name: data.user.name,
                    },
                });

            } else {

                setMessage(data.message);

            }

        } catch (error) {

            console.error(error);

            setMessage("Server connection failed");

        }

    };


    return (
        <div className="container">

            <div className="card">

                <h1>Login</h1>

                <form onSubmit={handleLogin}>

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit">
                        Login
                    </button>

                </form>

                {message && <p className="status-msg">{message}</p>}

                <p>
                    Don't have an account?{" "}
                    <Link to="/">
                        Register
                    </Link>
                </p>

            </div>

        </div>
    );
}


// ==========================
// SEND CUSTOM EMAIL PAGE
// ==========================

function SendEmail() {

    const [form, setForm] = useState({
        to: "",
        subject: "",
        message: "",
    });

    const [status, setStatus] = useState({ loading: false, success: "", error: "" });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSend = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, success: "", error: "" });

        try {
            const response = await fetch("http://localhost:5000/api/send-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await response.json();

            if (response.ok) {
                setStatus({ loading: false, success: data.message, error: "" });
                setForm({ to: "", subject: "", message: "" });
            } else {
                setStatus({ loading: false, success: "", error: data.message });
            }
        } catch (error) {
            console.error(error);
            setStatus({ loading: false, success: "", error: "Failed to connect to backend server" });
        }
    };

    return (
        <div className="container">

            <div className="card">

                <h1>📧 Send Email</h1>

                <form onSubmit={handleSend}>

                    <input
                        type="email"
                        name="to"
                        placeholder="Recipient Email (e.g. user@gmail.com)"
                        value={form.to}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="subject"
                        placeholder="Email Subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="message"
                        placeholder="Type your message here..."
                        value={form.message}
                        onChange={handleChange}
                        rows="4"
                        required
                    />

                    <button type="submit" disabled={status.loading}>
                        {status.loading ? "Sending Email..." : "Send Email"}
                    </button>

                </form>

                {status.success && <p className="status-msg success-msg">{status.success}</p>}
                {status.error && <p className="status-msg error-msg">{status.error}</p>}

            </div>

        </div>
    );
}


// ==========================
// WELCOME PAGE
// ==========================

function Welcome() {

    return (
        <div className="container">

            <div className="card">

                <h1>🎉 Welcome!</h1>

                <p>You have successfully logged in.</p>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }}>
                    <Link to="/send-email" className="button-link">
                        📧 Send Custom Email
                    </Link>
                    <Link to="/" style={{ textAlign: "center" }}>
                        Go to Register
                    </Link>
                </div>

            </div>

        </div>
    );
}


// ==========================
// APP
// ==========================

function App() {

    return (

        <BrowserRouter>

            <Navbar />

            <Routes>

                <Route
                    path="/"
                    element={<Register />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/send-email"
                    element={<SendEmail />}
                />

                <Route
                    path="/welcome"
                    element={<Welcome />}
                />

            </Routes>

        </BrowserRouter>

    );

}

export default App;