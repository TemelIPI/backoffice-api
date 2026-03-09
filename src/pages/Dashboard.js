import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Layout from "../components/Layout";

export default function Dashboard() {
  const [stats, setStats] = useState({ users: 0, components: 0, categories: 0, configurations: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [users, components, categories, configs] = await Promise.all([
          api.get("/users"),
          api.get("/components"),
          api.get("/categories"),
          api.get("/configurations/admin/all"),
        ]);
        setStats({
          users: users.data.length,
          components: components.data.length,
          categories: categories.data.length,
          configurations: configs.data.length,
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { label: "Utilisateurs", value: stats.users, link: "/users", color: "#3498db", icon: "👥" },
    { label: "Composants", value: stats.components, link: "/components", color: "#2ecc71", icon: "🔧" },
    { label: "Catégories", value: stats.categories, link: "/categories", color: "#e67e22", icon: "📦" },
    { label: "Configurations", value: stats.configurations, link: "/configurations", color: "#9b59b6", icon: "💾" },
  ];

  return (
    <Layout>
      <h1>Dashboard</h1>
      <div style={styles.grid}>
        {cards.map((c) => (
          <Link to={c.link} key={c.label} style={{ ...styles.card, borderTop: `4px solid ${c.color}` }}>
            <div style={styles.icon}>{c.icon}</div>
            <div style={{ ...styles.value, color: c.color }}>{c.value}</div>
            <div style={styles.label}>{c.label}</div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}

const styles = {
  grid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px", marginTop: "20px" },
  card: { background: "white", borderRadius: "12px", padding: "25px", textAlign: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", textDecoration: "none", color: "inherit" },
  icon: { fontSize: "36px", marginBottom: "10px" },
  value: { fontSize: "42px", fontWeight: "bold" },
  label: { color: "#7f8c8d", marginTop: "5px" },
};