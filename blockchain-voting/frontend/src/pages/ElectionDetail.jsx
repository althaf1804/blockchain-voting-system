import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import toast from "react-hot-toast";
import { ArrowLeft, CheckCircle, ExternalLink, Users, Clock, AlertCircle } from "lucide-react";

export default function ElectionDetail() {
  const { id }  = useParams();
  const { contract, account, connected, connectWallet } = useWeb3();

  const [election,   setElection]   = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [hasVoted,   setHasVoted]   = useState(false);
  const [selected,   setSelected]   = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [voting,     setVoting]     = useState(false);
  const [txHash,     setTxHash]     = useState("");

  const load = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const [e, c] = await Promise.all([
        contract.getElection(id),
        contract.getCandidates(id),
      ]);
      setElection(e);
      setCandidates(c);
      if (account) {
        const voted = await contract.checkVoted(id, account);
        setHasVoted(voted);
      }
    } catch (err) {
      toast.error("Failed to load election.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [contract, id, account]);

  const castVote = async () => {
    if (selected === null) return toast.error("Please select a candidate.");
    if (!connected)        return connectWallet();
    setVoting(true);
    const toastId = toast.loading("Submitting vote to blockchain...");
    try {
      const tx = await contract.castVote(id, selected);
      toast.loading("Waiting for confirmation...", { id: toastId });
      await tx.wait();
      setTxHash(tx.hash);
      setHasVoted(true);
      toast.success("🗳️ Vote cast successfully!", { id: toastId });
      load();
    } catch (err) {
      const msg = err.reason || err.message || "Transaction failed.";
      toast.error(msg.includes("Already voted") ? "You already voted in this election." : "Transaction failed. Try again.", { id: toastId });
    } finally {
      setVoting(false);
    }
  };

  const now   = Math.floor(Date.now() / 1000);
  const isLive = election && election.isActive && now >= Number(election.startTime) && now <= Number(election.endTime);
  const total  = candidates.reduce((s, c) => s + Number(c.voteCount), 0);
  const fmtDate = (ts) => new Date(Number(ts) * 1000).toLocaleString();

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-4">
      <div className="h-8 bg-slate-700 rounded w-1/3" />
      <div className="h-32 bg-slate-800 rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1,2,3].map(i => <div key={i} className="h-40 bg-slate-800 rounded-2xl" />)}
      </div>
    </div>
  );

  if (!election) return (
    <div className="text-center py-24 text-slate-500">
      <p>Election not found.</p>
      <Link to="/elections" className="text-cyan-400 mt-4 inline-block">← Back to Elections</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/elections" className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 text-sm transition-colors w-fit">
        <ArrowLeft size={16} /> Back to Elections
      </Link>

      {/* Election header */}
      <div className="card p-8 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className={`tag text-xs font-medium flex items-center gap-1.5 ${isLive ? "text-emerald-400 bg-emerald-900/30" : "text-slate-400 bg-slate-700"}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
            {isLive ? "Live" : election.isActive ? "Upcoming" : "Ended"}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">{election.title}</h1>
        <p className="text-slate-400 mb-6">{election.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          {[
            { label: "Total Votes", value: Number(election.totalVotes), icon: Users },
            { label: "Candidates",  value: candidates.length, icon: Users },
            { label: "Start",  value: fmtDate(election.startTime), icon: Clock },
            { label: "End",    value: fmtDate(election.endTime),   icon: Clock },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-slate-900/60 rounded-xl p-3">
              <p className="text-slate-500 text-xs mb-1">{label}</p>
              <p className="text-white font-semibold text-sm">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Already voted banner */}
      {hasVoted && (
        <div className="flex items-start gap-3 bg-emerald-900/20 border border-emerald-700/40 rounded-xl p-4 mb-8">
          <CheckCircle size={18} className="text-emerald-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-emerald-300 font-medium text-sm">You have already voted in this election.</p>
            {txHash && (
              <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer"
                className="text-xs text-emerald-500 hover:text-emerald-400 flex items-center gap-1 mt-1">
                View on Etherscan <ExternalLink size={10} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Not connected warning */}
      {!connected && isLive && (
        <div className="flex items-start gap-3 bg-amber-900/20 border border-amber-700/40 rounded-xl p-4 mb-8">
          <AlertCircle size={18} className="text-amber-400 mt-0.5" />
          <div>
            <p className="text-amber-200 text-sm">Connect your wallet to vote in this election.</p>
            <button onClick={connectWallet} className="text-xs text-amber-400 underline mt-1">Connect MetaMask</button>
          </div>
        </div>
      )}

      {/* Candidates */}
      <h2 className="text-xl font-bold mb-5">Candidates</h2>
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {candidates.map((c, i) => {
          const pct = total > 0 ? Math.round((Number(c.voteCount) / total) * 100) : 0;
          const chosen = selected === i;
          return (
            <button
              key={i}
              onClick={() => !hasVoted && isLive && setSelected(chosen ? null : i)}
              className={`card p-5 text-left w-full transition-all ${
                chosen ? "border-cyan-500 bg-cyan-900/20" :
                hasVoted || !isLive ? "cursor-default opacity-80" :
                "hover:border-slate-500 cursor-pointer"
              }`}
            >
              <div className="flex items-start gap-4 mb-4">
                <img src={c.imageUrl || `https://i.pravatar.cc/64?u=${c.name}`}
                  alt={c.name} className="w-14 h-14 rounded-full object-cover border-2 border-slate-600" />
                <div className="flex-1">
                  <h3 className="font-bold text-white">{c.name}</h3>
                  <p className="text-cyan-400 text-sm">{c.party}</p>
                </div>
                {chosen && <CheckCircle size={20} className="text-cyan-400 shrink-0 mt-1" />}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{Number(c.voteCount)} votes</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${pct}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Vote button */}
      {isLive && !hasVoted && (
        <button
          onClick={castVote} disabled={selected === null || voting}
          className={`w-full py-4 rounded-xl font-semibold text-base transition-all ${
            selected !== null && !voting
              ? "btn-primary"
              : "bg-slate-700 text-slate-500 cursor-not-allowed"
          }`}
        >
          {voting ? "Submitting to blockchain..." : selected !== null ? `Vote for ${candidates[selected]?.name}` : "Select a Candidate"}
        </button>
      )}
    </div>
  );
}
