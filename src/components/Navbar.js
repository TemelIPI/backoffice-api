import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>🖥️ ConfigurateurPC Admin</div>
      <div style={styles.links}>
        <Link style={styles.link} to="/">Dashboard</Link>
        <Link style={styles.link} to="/categories">Catégories</Link>
        <Link style={styles.link} to="/components">Composants</Link>
        <Link style={styles.link} to="/partners">Partenaires</Link>
        <Link style={styles.link} to="/configurations">Configurations</Link>
        <Link style={styles.link} to="/users">Utilisateurs</Link>
      </div>
      <div style={styles.user}>
        <span style={styles.username}>👤 {user?.name}</span>
        <button style={styles.logout} onClick={handleLogout}>Déconnexion</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: "flex", alignItems: "center", justifyContent: "space-between", background: "#2c3e50", color: "white", padding: "0 20px", height: "60px" },
  brand: { fontWeight: "bold", fontSize: "18px" },
  links: { display: "flex", gap: "5px" },
  link: { color: "white", textDecoration: "none", padding: "8px 12px", borderRadius: "6px", fontSize: "14px", transition: "background 0.2s" },
  user: { display: "flex", alignItems: "center", gap: "12px" },
  username: { fontSize: "14px" },
  logout: { background: "#e74c3c", color: "white", border: "none", padding: "7px 14px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
};