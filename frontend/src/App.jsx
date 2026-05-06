import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";

import AdminRoute from "./components/AdminRoute";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import About from "./pages/About";
import AIBar from "./pages/AIBar";
import AdminPanel from "./pages/AdminPanel";
import Analytics from "./pages/Analytics";
import Bookings from "./pages/Bookings";
import Cart from "./pages/Cart";
import Contact from "./pages/Contact";
import Dashboard from "./pages/Dashboard";
import DrinkDetails from "./pages/DrinkDetails";
import Drinks from "./pages/Drinks";
import Home from "./pages/Home";
import Loyalty from "./pages/Loyalty";
import Login from "./pages/Login";
import Notifications from "./pages/Notifications";
import Orders from "./pages/Orders";
import Payments from "./pages/Payments";
import QRMenu from "./pages/QRMenu";
import Signup from "./pages/Signup";

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-barrel-black/70">
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/drinks" element={<Drinks />} />
          <Route path="/drinks/:id" element={<DrinkDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
          <Route path="/loyalty" element={<ProtectedRoute><Loyalty /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/ai-bar" element={<AIBar />} />
          <Route path="/qr/:token" element={<QRMenu />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <AdminRoute>
                <Analytics />
              </AdminRoute>
            }
          />
        </Routes>
      </AnimatePresence>
      <Footer />
    </div>
  );
}
