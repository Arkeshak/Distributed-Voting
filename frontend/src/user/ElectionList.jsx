import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";

export default function ElectionList() {
  const navigate = useNavigate();

  const [elections, setElections] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [candidateId, setCandidateId] = useState(null);

  // 🔒 Auth guard + load elections
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    apiFetch("/elections")
      .then(setElections)
      .catch(err => {
        console.error("Election load failed", err);
        navigate("/login");
      });
  }, [navigate]);

  // 🚪 Logout handler
 

  const loadCandidates = async (id) => {
    setSelectedElection(id);
    setCandidateId(null); // reset previous vote
    const data = await apiFetch(`/elections/${id}/candidates`);
    setCandidates(data.candidates);
  };

  const vote = async () => {
    await apiFetch("/vote", {
      method: "POST",
      body: JSON.stringify({
        election_id: selectedElection,
        candidate_id: candidateId,
      }),
    });
    alert("Vote cast");
    setCandidateId(null);
  };

  return (
    <div>
      {/* 🔴 LOGOUT BUTTON */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>

      </div>

      <h3>Elections</h3>

      {elections.length === 0 && <p>No elections available</p>}

      {elections.map(e => (
        <button key={e.id} onClick={() => loadCandidates(e.id)}>
          {e.title}
        </button>
      ))}

      {candidates.map(c => (
        <div key={c.id}>
          <input
            type="radio"
            name="candidate"
            checked={candidateId === c.id}
            onChange={() => setCandidateId(c.id)}
          />
          {c.name}
        </div>
      ))}

      {candidateId && <button onClick={vote}>Submit Vote</button>}
    </div>
  );
}
