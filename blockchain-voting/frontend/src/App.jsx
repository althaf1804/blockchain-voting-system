import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Elections from "./pages/Elections.jsx";
import ElectionDetail from "./pages/ElectionDetail.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import Results from "./pages/Results.jsx";
import { useWeb3 } from "./context/Web3Context.jsx";

export default function App() {
  const { isAdmin } = useWeb3();

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      <main className="pt-20">
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/elections"     element={<Elections />} />
          <Route path="/elections/:id" element={<ElectionDetail />} />
          <Route path="/results"       element={<Results />} />
          <Route path="/admin"         element={isAdmin ? <AdminPanel /> : <Navigate to="/" />} />
          <Route path="*"              element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
