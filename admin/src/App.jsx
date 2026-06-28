import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Masters from "./pages/Masters";
import MasterDetail from "./pages/MasterDetail";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Services from "./pages/Services";
import Stats from "./pages/Stats";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/masters" element={<Masters />} />
        <Route path="/masters/:id" element={<MasterDetail />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/services" element={<Services />} />
        <Route path="/stats" element={<Stats />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
