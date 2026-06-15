import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { Web3Provider } from "./context/Web3Context.jsx";
import { Toaster } from "react-hot-toast";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Web3Provider>
        <App />
        <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" } }} />
      </Web3Provider>
    </BrowserRouter>
  </React.StrictMode>
);
