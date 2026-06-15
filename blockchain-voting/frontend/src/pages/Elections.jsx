import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import { Calendar, Users, Clock, CheckCircle, ArrowRight, AlertCircle } from "lucide-react";

function ElectionCard({ election, index }) {
  const now = Math.floor(Date.now() / 1000);
  const start = Number(election.startTime);
  const end   = Number(election.endTime);

  const status =
    !election.isActive       ? { label: "Ended",    color: "text-slate-400",  bg: "bg-slate-800",  dot: "bg-slate-500" } :
    now < start              ? { label: "Upcoming", color: "text-amber-400",  bg: "bg-amber-900/30", dot: "bg-amber-400" } :
    now > end                ? { label: "Ended",    color: "text-slate-400",  bg: "bg-slate-800",  dot: "bg-slate-500" } :
                               { label: "Live",     color: "text-emerald-400", bg: "bg-emerald-900/30", dot: "bg-emerald-400 animate-pulse" };

  const fmtDate = (ts) => new Date(ts * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="card p-6 hover:border-slate-500 transition-all hover:-translate-y-0.5 group">
      <div className="flex items-start justify-between mb-4">
        <span className={`tag font-medium ${status.color} ${status.bg} border border-current/20 flex items-center gap-1.5`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>
        <span className="text-slate-600 text-xs font-mono">#{String(index + 1).padStart(3, "0")}</span>
      </div>

      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
        {election.title}
      </h3>
      <p className="text-slate-400 text-sm mb-5 line-clamp-2">{election.description}</p>

      <div className="grid grid-cols-2 gap-3 mb-5 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Calendar size={12} />
          <span>Starts {fmtDate(start)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={12} />
          <span>Ends {fmtDate(end)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={12} />
          <span>{Number(election.totalVotes)} votes cast</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle size={12} />
          <span>{election.isActive ? "Active" : "Closed"}</span>
        </div>
      </div>

      <Link
        to={`/elections/${election.id}`}
        className="w-full flex items-center justify-center gap-2 bg-slate-700/60 hover:bg-slate-700 border border-slate-600 hover:border-slate-500 text-slate-200 text-sm font-medium py-2.5 rounded-xl transition-all"
      >
        View Election <ArrowRight size={14} />
      </Link>
    </div>
  );
}

export default function Elections() {
  const { contract, connected } = useWeb3();
  const [elections, setElections] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("all");

  useEffect(() => {
    async function load() {
      if (!contract) { setLoading(false); return; }
      try {
        const count = Number(await contract.getElectionCount());
        const list  = await Promise.all(
          Array.from({ length: count }, (_, i) => contract.getElection(i + 1))
        );
        setElections(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [contract]);

  const now = Math.floor(Date.now() / 1000);
  const filtered = elections.filter(e => {
    const s = Number(e.startTime), en = Number(e.endTime);
    if (filter === "live")     return e.isActive && now >= s && now <= en;
    if (filter === "upcoming") return e.isActive && now < s;
    if (filter === "ended")    return !e.isActive || now > en;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">Elections</h1>
        <p className="text-slate-400">Browse and participate in active blockchain elections.</p>
      </div>

      {!connected && (
        <div className="flex items-start gap-3 bg-amber-900/20 border border-amber-700/40 rounded-xl p-4 mb-8">
          <AlertCircle size={18} className="text-amber-400 mt-0.5 shrink-0" />
          <p className="text-amber-200 text-sm">Connect your MetaMask wallet to cast votes in elections.</p>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {["all","live","upcoming","ended"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
              filter === f ? "bg-cyan-900/50 text-cyan-300 border border-cyan-700" : "bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500"
            }`}
          >{f}</button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="card p-6 h-64 animate-pulse bg-slate-800" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-slate-500">
          <Vote size={40} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">No elections found.</p>
          {!connected && <p className="text-sm mt-2">Connect your wallet to see elections.</p>}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((e, i) => <ElectionCard key={e.id} election={e} index={i} />)}
        </div>
      )}
    </div>
  );
}
