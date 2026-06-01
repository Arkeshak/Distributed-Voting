import { useState } from "react";
import { apiFetch } from "../api";

export default function CreateElection() {
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const create = async () => {
    if (!title || !startsAt || !endsAt) {
      alert("Please fill all fields");
      return;
    }

    if (new Date(startsAt) >= new Date(endsAt)) {
      alert("End time must be after start time");
      return;
    }

    await apiFetch("/elections", {
      method: "POST",
      body: JSON.stringify({
        title,
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
      }),
    });

    alert("Election created");

    // reset form
    setTitle("");
    setStartsAt("");
    setEndsAt("");
  };

  return (
    <div>
      <h3>Create Election</h3>

      <input
        placeholder="Election title"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <br /><br />

      <label>Start time</label><br />
      <input
        type="datetime-local"
        value={startsAt}
        onChange={e => setStartsAt(e.target.value)}
      />

      <br /><br />

      <label>End time</label><br />
      <input
        type="datetime-local"
        value={endsAt}
        onChange={e => setEndsAt(e.target.value)}
      />

      <br /><br />

      <button onClick={create}>Create</button>
    </div>
  );
}
