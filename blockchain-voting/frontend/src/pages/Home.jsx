import React from "react";
import { Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import { Vote, Shield, Eye, Lock, ArrowRight, Zap, Globe } from "lucide-react";

const FEATURES = [
  { icon: Shield, title: "Tamper-Proof",    desc: "Every vote is recorded on the Ethereum blockchain — immutable and verifiable by anyone." },
  { icon: Eye,    title: "Fully Transparent", desc: "All transactions are publicly auditable. No black boxes, no hidden tallying." },
  { icon: Lock,   title: "Secure Identity",  desc: "Your Ethereum wallet is your identity. One wallet, one vote per election." },
  { icon: Zap,    title: "Instant Results",  desc: "Smart contracts tally votes automatically. No waiting, no human error." },
  { icon: Globe,  title: "Accessible",       desc: "Vote from anywhere in the world with just a MetaMask wallet." },
  { icon: Vote,   title: "Decentralized",    desc: "No single point of control or failure. The system runs itself." },
];

const STEPS = [
  { n: "01", title: "Connect Wallet", desc: "Install MetaMask and connect your Ethereum wallet to the platform." },
  { n: "02", title: "Browse Elections", desc: "View active elections and read about the candidates and their platforms." },
  { n: "03", title: "Cast Your Vote",  desc: "Select your preferred candidate and confirm the transaction in MetaMask." },
  { n: "04", title: "Verify On-Chain", desc: "Your vote is permanently recorded. Track results in real time." },
];

export default function Home() {
  const { connected, connectWallet } = useWeb3();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-cyan-900/30 border border-cyan-700/50 text-cyan-300 text-xs font-mono px-4 py-2 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Powered by Ethereum Smart Contracts
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold mb-6 leading-tight">
          <span className="gradient-text">Voting you can</span><br />
          <span className="text-white">actually trust.</span>
        </h1>

        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
          BlockVote is a fully decentralized election platform where every vote is
          cryptographically secured, publicly verifiable, and permanently stored on the blockchain.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {!connected ? (
            <button onClick={connectWallet} className="btn-primary text-base px-8 py-4">
              Connect Wallet to Vote
            </button>
          ) : (
            <Link to="/elections" className="btn-primary text-base px-8 py-4 inline-flex items-center gap-2">
              View Elections <ArrowRight size={18} />
            </Link>
          )}
          <Link to="/results" className="btn-secondary text-base px-8 py-4 inline-flex items-center gap-2">
            View Results
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24">
        {[
          { v: "100%", l: "Transparent" },
          { v: "0",    l: "Downtime" },
          { v: "∞",    l: "Verifiable" },
          { v: "ETH",  l: "Powered By" },
        ].map(s => (
          <div key={s.l} className="card p-6 text-center">
            <div className="text-3xl font-bold gradient-text mb-1">{s.v}</div>
            <div className="text-slate-400 text-sm">{s.l}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="mb-24">
        <h2 className="text-3xl font-bold text-center mb-4">Why BlockVote?</h2>
        <p className="text-slate-400 text-center mb-12">The features that make blockchain voting better than traditional systems.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 hover:border-slate-500 transition-colors group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center mb-4 group-hover:border-cyan-500/60 transition-colors">
                <Icon size={20} className="text-cyan-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mb-24">
        <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
        <p className="text-slate-400 text-center mb-12">Four simple steps from wallet to verified vote.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map(({ n, title, desc }) => (
            <div key={n} className="card p-6">
              <span className="text-4xl font-black text-slate-700 font-mono block mb-4">{n}</span>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mb-24 text-center card p-12 bg-gradient-to-br from-slate-800 to-slate-900">
        <h2 className="text-3xl font-bold mb-4">Ready to make your voice heard?</h2>
        <p className="text-slate-400 mb-8">Connect your MetaMask wallet and participate in ongoing elections.</p>
        <Link to="/elections" className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2">
          Browse Elections <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
