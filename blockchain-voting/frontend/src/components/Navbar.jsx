import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import { Vote, Menu, X, Shield, ChevronDown } from "lucide-react";

const LINKS = [
  { to: "/",          label: "Home" },
  { to: "/elections", label: "Elections" },
  { to: "/results",   label: "Results" },
];

export default function Navbar() {
  const { account, connected, connectWallet, disconnectWallet, formatAddress, isAdmin, loading } = useWeb3();
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Vote size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold gradient-text">BlockVote</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {LINKS.map(l => (
            <Link
              key={l.to} to={l.to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive(l.to) ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >{l.label}</Link>
          ))}
          {isAdmin && (
            <Link to="/admin" className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              isActive("/admin") ? "bg-cyan-900/50 text-cyan-300" : "text-cyan-400 hover:text-cyan-300 hover:bg-cyan-900/30"
            }`}>
              <Shield size={14} /> Admin
            </Link>
          )}
        </div>

        {/* Wallet button */}
        <div className="hidden md:block relative">
          {connected ? (
            <button
              onClick={() => setDropdown(!dropdown)}
              className="flex items-center gap-2 bg-slate-800 border border-slate-600 rounded-xl px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500 transition-all"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {formatAddress(account)}
              <ChevronDown size={14} />
            </button>
          ) : (
            <button onClick={connectWallet} disabled={loading} className="btn-primary py-2 text-sm">
              {loading ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
          {dropdown && (
            <div className="absolute right-0 mt-2 w-44 card shadow-xl py-1 z-50">
              <button
                onClick={() => { disconnectWallet(); setDropdown(false); }}
                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-slate-700 transition-colors"
              >Disconnect</button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2 text-slate-400 hover:text-white" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-700 bg-slate-900 px-4 py-4 space-y-2">
          {LINKS.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                isActive(l.to) ? "bg-slate-700 text-white" : "text-slate-400"
              }`}>{l.label}</Link>
          ))}
          {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-medium text-cyan-400">Admin Panel</Link>}
          <div className="pt-2">
            {connected ? (
              <button onClick={disconnectWallet} className="w-full btn-secondary text-sm py-2.5">
                Disconnect ({formatAddress(account)})
              </button>
            ) : (
              <button onClick={connectWallet} disabled={loading} className="w-full btn-primary text-sm py-2.5">
                {loading ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
