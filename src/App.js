import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import Components from "./pages/Components";
import Partners from "./pages/Partners";
import Users from "./pages/Users";
import Configurations from "./pages/Configurations";
import Configurateur from "./pages/Configurateur";
import MesConfigurations from "./pages/MesConfigurations";

// Route protégée admin
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== "admin") return <Navigate to="/configurateur" />;
  return children;
};

// Route protégée user
const UserRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return children;
};

// Redirection selon rôle après login
const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === "admin") return <Navigate to="/dashboard" />;
  return <Navigate to="/configurateur" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<HomeRedirect />} />

      {/* Routes Admin */}
      <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
      <Route path="/categories" element={<AdminRoute><Categories /></AdminRoute>} />
      <Route path="/components" element={<AdminRoute><Components /></AdminRoute>} />
      <Route path="/partners" element={<AdminRoute><Partners /></AdminRoute>} />
      <Route path="/users" element={<AdminRoute><Users /></AdminRoute>} />
      <Route path="/configurations" element={<AdminRoute><Configurations /></AdminRoute>} />

      {/* Routes User */}
      <Route path="/configurateur" element={<UserRoute><Configurateur /></UserRoute>} />
      <Route path="/mes-configurations" element={<UserRoute><MesConfigurations /></UserRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}