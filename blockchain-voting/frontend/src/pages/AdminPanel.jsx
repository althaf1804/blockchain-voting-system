import React, { useEffect, useState } from "react";
import { useWeb3 } from "../context/Web3Context.jsx";
import toast from "react-hot-toast";
import { Shield, Plus, Power, Loader } from "lucide-react";

const Input = ({ label, ...props }) => (
  <div>
    <label className="block text-sm text-slate-400 mb-1.5">{label}</label>
    <input
      {...props}
      className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
    />
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div>
    <label className="block text-sm text-slate-400 mb-1.5">{label}</label>
    <textarea
      {...props}
      rows={3}
      className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
    />
  </div>
);

export default function AdminPanel() {
  const { contract, isAdmin } = useWeb3();
  const [elections, setElections] = useState([]);
  const [busy, setBusy]           = useState(false);
  const [tab, setTab]             = useState("create");

  // Form states
  const [elForm, setElForm] = useState({ title: "", description: "", startTime: "", endTime: "" });
  const [cForm,  setCForm]  = useState({ electionId: "", name: "", party: "", imageUrl: "" });

  const loadElections = async () => {
    if (!contract) return;
    const count = Number(await contract.getElectionCount());
    const list  = await Promise.all(Array.from({ length: count }, (_, i) => contract.getElection(i + 1)));
    setElections(list);
  };

  useEffect(() => { loadElections(); }, [contract]);

  const toUnix = (str) => Math.floor(new Date(str).getTime() / 1000);

  const createElection = async () => {
    const { title, description, startTime, endTime } = elForm;
    if (!title || !startTime || !endTime) return toast.error("Fill all required fields.");
    setBusy(true);
    const t = toast.loading("Creating election...");
    try {
      const tx = await contract.createElection(title, description, toUnix(startTime), toUnix(endTime));
      await tx.wait();
      toast.success("Election created!", { id: t });
      setElForm({ title: "", description: "", startTime: "", endTime: "" });
      loadElections();
    } catch (err) {
      toast.error(err.reason || "Transaction failed.", { id: t });
    } finally { setBusy(false); }
  };

  const addCandidate = async () => {
    const { electionId, name, party } = cForm;
    if (!electionId || !name) return toast.error("Election ID and name are required.");
    setBusy(true);
    const t = toast.loading("Adding candidate...");
    try {
      const tx = await contract.addCandidate(electionId, name, party, cForm.imageUrl);
      await tx.wait();
      toast.success("Candidate added!", { id: t });
      setCForm({ electionId: "", name: "", party: "", imageUrl: "" });
    } catch (err) {
      toast.error(err.reason || "Transaction failed.", { id: t });
    } finally { setBusy(false); }
  };

  const endElection = async (id) => {
    if (!window.confirm(`End election #${id}? This cannot be undone.`)) return;
    setBusy(true);
    const t = toast.loading("Ending election...");
    try {
      const tx = await contract.endElection(id);
      await tx.wait();
      toast.success("Election ended.", { id: t });
      loadElections();
    } catch (err) {
      toast.error(err.reason || "Transaction failed.", { id: t });
    } finally { setBusy(false); }
  };

  if (!isAdmin) return (
    <div className="text-center py-24 text-slate-500">
      <Shield size={40} className="mx-auto mb-4 opacity-30" />
      <p>Admin access only.</p>
    </div>
  );

  const TABS = ["create", "candidate", "manage"];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-cyan-900/50 border border-cyan-700 flex items-center justify-center">
          <Shield size={20} className="text-cyan-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-slate-400 text-sm">Manage elections and candidates on the blockchain</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium capitalize transition-colors ${
              tab === t ? "bg-cyan-900/50 text-cyan-300 border border-cyan-700" : "bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500"
            }`}>
            {t === "create" ? "Create Election" : t === "candidate" ? "Add Candidate" : "Manage"}
          </button>
        ))}
      </div>

      {/* Create Election */}
      {tab === "create" && (
        <div className="card p-8 space-y-5">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Plus size={18} className="text-cyan-400" /> New Election</h2>
          <Input label="Title *" placeholder="e.g. Presidential Election 2024" value={elForm.title}
            onChange={e => setElForm(p => ({ ...p, title: e.target.value }))} />
          <Textarea label="Description" placeholder="Brief description of this election..." value={elForm.description}
            onChange={e => setElForm(p => ({ ...p, description: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date & Time *" type="datetime-local" value={elForm.startTime}
              onChange={e => setElForm(p => ({ ...p, startTime: e.target.value }))} />
            <Input label="End Date & Time *" type="datetime-local" value={elForm.endTime}
              onChange={e => setElForm(p => ({ ...p, endTime: e.target.value }))} />
          </div>
          <button onClick={createElection} disabled={busy} className="btn-primary w-full">
            {busy ? <><Loader size={16} className="inline animate-spin mr-2" />Creating...</> : "Create Election on Blockchain"}
          </button>
        </div>
      )}

      {/* Add Candidate */}
      {tab === "candidate" && (
        <div className="card p-8 space-y-5">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Plus size={18} className="text-cyan-400" /> Add Candidate</h2>
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Election *</label>
            <select value={cForm.electionId} onChange={e => setCForm(p => ({ ...p, electionId: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-500">
              <option value="">Select election…</option>
              {elections.map(e => <option key={e.id} value={Number(e.id)}>#{Number(e.id)} — {e.title}</option>)}
            </select>
          </div>
          <Input label="Candidate Name *" placeholder="Full name" value={cForm.name}
            onChange={e => setCForm(p => ({ ...p, name: e.target.value }))} />
          <Input label="Party / Affiliation" placeholder="e.g. Democratic Party" value={cForm.party}
            onChange={e => setCForm(p => ({ ...p, party: e.target.value }))} />
          <Input label="Photo URL" placeholder="https://example.com/photo.jpg" value={cForm.imageUrl}
            onChange={e => setCForm(p => ({ ...p, imageUrl: e.target.value }))} />
          <button onClick={addCandidate} disabled={busy} className="btn-primary w-full">
            {busy ? <><Loader size={16} className="inline animate-spin mr-2" />Adding...</> : "Add Candidate to Blockchain"}
          </button>
        </div>
      )}

      {/* Manage Elections */}
      {tab === "manage" && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">All Elections</h2>
          {elections.length === 0 ? (
            <p className="text-slate-500 text-sm">No elections yet.</p>
          ) : elections.map(e => {
            const now = Math.floor(Date.now() / 1000);
            const active = e.isActive && now <= Number(e.endTime);
            return (
              <div key={e.id} className="card p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{e.title}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{Number(e.totalVotes)} votes · ID #{Number(e.id)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`tag text-xs ${active ? "text-emerald-400 bg-emerald-900/30" : "text-slate-400 bg-slate-700"}`}>
                    {active ? "Active" : "Ended"}
                  </span>
                  {active && (
                    <button onClick={() => endElection(Number(e.id))} disabled={busy}
                      className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 border border-red-800 hover:border-red-600 px-3 py-1.5 rounded-lg transition-colors">
                      <Power size={12} /> End
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
