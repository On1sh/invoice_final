import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import type { CSSProperties } from "react";
import api from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      // ✅ Fixed: correct endpoint /user/login
      const res = await api.post("/user/login", { email, password });

      // ✅ Fixed: backend returns "accessToken" not "token"
      localStorage.setItem("accessToken", res.data.accessToken);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>☕ Welcome Back</h2>

        {error && <p style={styles.error}>{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          style={styles.input}
        />

        <button onClick={handleLogin} disabled={loading} style={styles.button}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* ✅ Fixed: moved inside return, not floating outside */}
        <p style={{ marginTop: "15px", fontSize: "14px" }}>
          Don't have an account?{" "}
          <Link to="/register" style={styles.link}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles: { [key: string]: CSSProperties } = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f5f3f0",
  },
  card: {
    padding: "40px",
    background: "white",
    borderRadius: "12px",
    width: "320px",
    textAlign: "center",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
  },
  title: {
    margin: "0 0 20px 0",
    fontSize: "22px",
    color: "#3e2723",
  },
  error: {
    color: "#c62828",
    background: "#ffebee",
    border: "1px solid #ef9a9a",
    borderRadius: "6px",
    padding: "8px",
    fontSize: "13px",
    marginBottom: "10px",
  },
  input: {
    width: "100%",
    padding: "10px",
    margin: "8px 0",
    borderRadius: "6px",
    border: "1px solid #ccc",
    boxSizing: "border-box" as const,
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "10px",
    marginTop: "10px",
    borderRadius: "6px",
    border: "none",
    background: "#3e2723",
    color: "white",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
  },
  link: {
    color: "#3e2723",
    fontWeight: "600",
  },
};
