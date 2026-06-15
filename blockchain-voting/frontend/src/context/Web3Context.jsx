import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import VotingABI from "../utils/VotingABI.json";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const Web3Context = createContext(null);
export const useWeb3 = () => useContext(Web3Context);

export function Web3Provider({ children }) {
  const [account, setAccount]       = useState(null);
  const [provider, setProvider]     = useState(null);
  const [signer, setSigner]         = useState(null);
  const [contract, setContract]     = useState(null);
  const [isAdmin, setIsAdmin]       = useState(false);
  const [chainId, setChainId]       = useState(null);
  const [loading, setLoading]       = useState(false);
  const [connected, setConnected]   = useState(false);

  const initContract = useCallback((signerOrProvider) => {
    const c = new ethers.Contract(CONTRACT_ADDRESS, VotingABI, signerOrProvider);
    setContract(c);
    return c;
  }, []);

  const checkAdmin = useCallback(async (c, addr) => {
    try {
      const adminAddr = await c.admin();
      setIsAdmin(adminAddr.toLowerCase() === addr.toLowerCase());
    } catch { setIsAdmin(false); }
  }, []);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      toast.error("MetaMask not found! Please install MetaMask.");
      window.open("https://metamask.io/download/", "_blank");
      return;
    }
    setLoading(true);
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum);
      const accounts  = await _provider.send("eth_requestAccounts", []);
      const _signer   = await _provider.getSigner();
      const network   = await _provider.getNetwork();

      setProvider(_provider);
      setSigner(_signer);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setConnected(true);

      const c = initContract(_signer);
      await checkAdmin(c, accounts[0]);
      toast.success("Wallet connected!");
    } catch (err) {
      toast.error(err.message?.includes("rejected") ? "Connection rejected." : "Failed to connect wallet.");
    } finally {
      setLoading(false);
    }
  }, [initContract, checkAdmin]);

  const disconnectWallet = useCallback(() => {
    setAccount(null); setProvider(null); setSigner(null);
    setContract(null); setIsAdmin(false); setConnected(false);
    toast("Wallet disconnected.");
  }, []);

  // Auto-connect if previously connected
  useEffect(() => {
    if (!window.ethereum) return;
    window.ethereum.request({ method: "eth_accounts" }).then(accounts => {
      if (accounts.length > 0) connectWallet();
    });

    const onAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnectWallet();
      else { setAccount(accounts[0]); connectWallet(); }
    };
    const onChainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);
    return () => {
      window.ethereum?.removeListener("accountsChanged", onAccountsChanged);
      window.ethereum?.removeListener("chainChanged", onChainChanged);
    };
  }, []);

  const formatAddress = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";

  return (
    <Web3Context.Provider value={{
      account, provider, signer, contract,
      isAdmin, chainId, loading, connected,
      connectWallet, disconnectWallet, formatAddress,
    }}>
      {children}
    </Web3Context.Provider>
  );
}
