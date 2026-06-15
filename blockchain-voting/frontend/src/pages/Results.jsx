import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import { Trophy, Users, BarChart2, ArrowRight } from "lucide-react";

export default function Results() {
  const { contract } = useWeb3();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!contract) { setLoading(false); return; }
      try {
        const count = Number(await contract.getElectionCount());
        const list = [];
        for (let i = 1; i <= count; i++) {
          const election   = await contract.getElection(i);
          const candidates = await contract.getCandidates(i);
          const now = Math.floor(Date.now() / 1000);
          const ended = !election.isActive || now > Number(election.endTime);
          list.push({ election, candidates, ended });
        }
        setResults(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [contract]);

  const getWinner = (candidates) => {
    if (!candidates.length) return null;
    return candidates.reduce((a, b) => Number(a.voteCount) > Number(b.voteCount) ? a : b);
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
      {[1, 2].map(i => <div key={i} className="card h-48 animate-pulse bg-slate-800" />)}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">Election Results</h1>
        <p className="text-slate-400">Live vote tallies and final results from all elections.</p>
      </div>

      {results.length === 0 ? (
        <div className="text-center py-24 text-slate-500">
          <BarChart2 size={40} className="mx-auto mb-4 opacity-30" />
          <p>No elections found. Connect your wallet to load data.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {results.map(({ election, candidates, ended }, idx) => {
            const total  = candidates.reduce((s, c) => s + Number(c.voteCount), 0);
            const winner = ended ? getWinner(candidates) : null;

            return (
              <div key={idx} className="card p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">{election.title}</h2>
                    <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
                      <Users size={13} /> {total} total votes
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`tag text-xs font-medium flex items-center gap-1.5 ${
                      ended ? "text-slate-400 bg-slate-700" : "text-emerald-400 bg-emerald-900/30"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${ended ? "bg-slate-500" : "bg-emerald-400 animate-pulse"}`} />
                      {ended ? "Ended" : "Live"}
                    </span>
                    <Link to={`/elections/${election.id}`}
                      className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors">
                      Details <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>

                {/* Winner banner */}
                {ended && winner && (
                  <div className="flex items-center gap-3 bg-amber-900/20 border border-amber-700/40 rounded-xl p-4 mb-6">
                    <Trophy size={20} className="text-amber-400 shrink-0" />
                    <div>
                      <p className="text-amber-200 font-semibold text-sm">Winner: {winner.name}</p>
                      <p className="text-amber-400/70 text-xs">{winner.party} — {Number(winner.voteCount)} votes</p>
                    </div>
                  </div>
                )}

                {/* Candidates bar chart */}
                <div className="space-y-4">
                  {[...candidates]
                    .sort((a, b) => Number(b.voteCount) - Number(a.voteCount))
                    .map((c, i) => {
                      const pct = total > 0 ? Math.round((Number(c.voteCount) / total) * 100) : 0;
                      const isWinner = ended && winner && c.name === winner.name;
                      return (
                        <div key={i}>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <img
                                src={c.imageUrl || `https://i.pravatar.cc/32?u=${c.name}`}
                                alt={c.name}
                                className="w-7 h-7 rounded-full object-cover border border-slate-600"
                              />
                              <span className="text-sm font-medium text-white">{c.name}</span>
                              <span className="text-xs text-slate-500">{c.party}</span>
                              {isWinner && <Trophy size={13} className="text-amber-400" />}
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-bold text-white">{pct}%</span>
                              <span className="text-xs text-slate-500 ml-2">({Number(c.voteCount)})</span>
                            </div>
                          </div>
                          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${
                                isWinner
                                  ? "bg-gradient-to-r from-amber-400 to-orange-500"
                                  : "bg-gradient-to-r from-cyan-600 to-blue-600"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>

                {!ended && (
                  <p className="text-xs text-slate-500 mt-4 text-center">
                    🔴 Election is live — results update in real time
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
