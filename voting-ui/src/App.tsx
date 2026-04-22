import { useState, useEffect } from "react";
import { ethers } from "ethers";
import config from "./config.json";
import { Toaster, toast } from "react-hot-toast";

const contractAddress = config.address;
const abi = config.abi;

function App() {
  const [account, setAccount] = useState("");
  const [candidates, setCandidates] = useState<any[]>([]);
  const [winner, setWinner] = useState("");
  const [remainingTime, setRemainingTime] = useState(0);
  const [newCandidate, setNewCandidate] = useState("");
  const [loading, setLoading] = useState(false);

  const provider = new ethers.BrowserProvider(window.ethereum);

  // 🔗 Connect Wallet
  const connectWallet = async () => {
    try {
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      toast.success("Wallet connected");
    } catch {
      toast.error("Connection failed");
    }
  };

  // 📦 Get Contract
  const getContract = async (withSigner = false) => {
    if (withSigner) {
      const signer = await provider.getSigner();
      return new ethers.Contract(contractAddress, abi, signer);
    }
    return new ethers.Contract(contractAddress, abi, provider);
  };

  // 🪪 Register
  const register = async () => {
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.registerVoter();
      await tx.wait();
      toast.success("Registered successfully");
    } catch (err: any) {
      toast.error(err.reason || "Registration failed");
    }
    setLoading(false);
  };

  // 🗳 Vote
  const vote = async (index: number) => {
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.vote(index);
      await tx.wait();

      await loadCandidates();
      await loadWinner();

      toast.success("Vote successful");
    } catch (err: any) {
      toast.error(err.reason || "Voting failed");
    }
    setLoading(false);
  };

  // ➕ Add Candidate
  const addCandidate = async () => {
    if (!newCandidate) return;

    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.addCandidate(newCandidate);
      await tx.wait();

      setNewCandidate("");
      await loadCandidates();

      toast.success("Candidate added");
    } catch (err: any) {
      toast.error(err.reason || "Only admin can add");
    }
    setLoading(false);
  };

  // 📊 Load Data
  const loadCandidates = async () => {
    try {
      const contract = await getContract();
      const data = await contract.getCandidates();
      setCandidates(data);
    } catch {}
  };

  const loadWinner = async () => {
    try {
      const contract = await getContract();
      const w = await contract.getWinner();
      setWinner(w);
    } catch {}
  };

  const loadTime = async () => {
    try {
      const contract = await getContract();
      const t = await contract.getRemainingTime();
      setRemainingTime(Number(t));
    } catch {}
  };

  useEffect(() => {
    loadCandidates();
    loadWinner();
    loadTime();

    const interval = setInterval(loadTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "white",
        padding: "40px",
        textAlign: "center",
        fontFamily: "sans-serif"
      }}
    >
      <Toaster />

      {/* 🌈 Title */}
      <h1
        style={{
          fontSize: "36px",
          background: "linear-gradient(to right, #22c55e, #06b6d4)",
          WebkitBackgroundClip: "text" as any,
          WebkitTextFillColor: "transparent" as any,
          display: "inline-block",
          marginBottom: "20px"
        }}
      >
        🗳️ Voting DApp
      </h1>

      {/* Wallet */}
      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={connectWallet}
          style={{
            padding: "10px 20px",
            background: "#22c55e",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          Connect Wallet
        </button>
        <p style={{ marginTop: "10px", fontSize: "14px" }}>{account}</p>
      </div>

      {/* Register */}
      <button
        onClick={register}
        disabled={loading}
        style={{
          padding: "10px 20px",
          background: "#3b82f6",
          border: "none",
          borderRadius: "8px",
          marginBottom: "20px",
          cursor: "pointer"
        }}
      >
        Register as Voter
      </button>

      {/* Timer */}
      <h3>
        ⏳{" "}
        {remainingTime > 0
          ? `${Math.floor(remainingTime / 60)}m ${remainingTime % 60}s`
          : "Voting Ended"}
      </h3>

      {/* Winner */}
      <h2
  style={{
    marginBottom: "30px",
    fontSize: "28px",
    fontWeight: "bold",
    color: "#facc15", // 🔥 GOLD COLOR
  }}
>
  🏆 Winner: {winner || "Not decided"}
</h2>
      {loading && <p>⏳ Processing...</p>}

      {/* Candidates */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          justifyContent: "center",
          flexWrap: "wrap"
        }}
      >
        {candidates.map((c: any, i: number) => (
          <div
            key={i}
            style={{
              background: "#1e293b",
              padding: "20px",
              borderRadius: "12px",
              width: "200px",
              boxShadow: "0 0 10px rgba(0,0,0,0.5)"
            }}
          >
            <h3>{c.name}</h3>
            <p>Votes: {c.voteCount.toString()}</p>

            <button
              onClick={() => vote(i)}
              disabled={remainingTime <= 0 || loading}
              style={{
                marginTop: "10px",
                padding: "8px",
                width: "100%",
                background:
                  remainingTime > 0 ? "#22c55e" : "#64748b",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              Vote
            </button>
          </div>
        ))}
      </div>

      {/* Admin Panel */}
      <div
        style={{
          marginTop: "40px",
          background: "#1e293b",
          padding: "20px",
          borderRadius: "12px",
          maxWidth: "400px",
          marginInline: "auto"
        }}
      >
        <h3>⚙️ Admin Panel</h3>

        <input
          placeholder="Candidate name"
          value={newCandidate}
          onChange={(e) => setNewCandidate(e.target.value)}
          style={{
            padding: "10px",
            width: "70%",
            marginRight: "10px",
            borderRadius: "6px",
            border: "none"
          }}
        />

        <button
          onClick={addCandidate}
          disabled={loading}
          style={{
            padding: "10px",
            background: "#f59e0b",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

export default App;