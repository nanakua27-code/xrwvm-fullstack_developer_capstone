import { Routes, Route, Navigate } from "react-router-dom";

import LoginPanel from "./components/Login/Login";
import Register from "./components/Register/Register";
import Dealers from "./components/Dealers/Dealers";

function App() {
  return (
    <Routes>

      {/* Redirect homepage to dealerships */}
      <Route
        path="/"
        element={<Navigate to="/dealers" replace />}
      />

      {/* Login page */}
      <Route
        path="/login"
        element={<LoginPanel />}
      />

      {/* Registration page */}
      <Route
        path="/register"
        element={<Register />}
      />

      {/* Dealership listing */}
      <Route
        path="/dealers"
        element={<Dealers />}
      />

      {/* Redirect unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/dealers" replace />}
      />

    </Routes>
  );
}

export default App;
