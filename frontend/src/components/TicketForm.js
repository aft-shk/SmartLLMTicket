import { useState } from "react";
import API from "../api";

function TicketForm({ onTicketCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("general");
  const [priority, setPriority] = useState("low");
  const [loadingLLM, setLoadingLLM] = useState(false);

  const classifyDescription = async () => {
    if (!description) return;

    try {
      setLoadingLLM(true);
      const res = await API.post("tickets/classify/", {
        description,
      });

      if (res.data.suggested_category) {
        setCategory(res.data.suggested_category);
      }

      if (res.data.suggested_priority) {
        setPriority(res.data.suggested_priority);
      }
    } catch (err) {
      console.log("LLM failed");
    } finally {
      setLoadingLLM(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await API.post("tickets/", {
      title,
      description,
      category,
      priority,
    });

    onTicketCreated(res.data);

    setTitle("");
    setDescription("");
  };

  return (
  <form onSubmit={handleSubmit}>
    <h2>Create Ticket</h2>

    <input
      placeholder="Title"
      value={title}
      maxLength={200}
      required
      onChange={(e) => setTitle(e.target.value)}
    />

    <textarea
      placeholder="Description"
      value={description}
      required
      onBlur={classifyDescription}
      onChange={(e) => setDescription(e.target.value)}
    />

    {loadingLLM && <div className="ai-loading">Analyzing with AI...</div>}

    <div className="select-row">
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="billing">Billing</option>
        <option value="technical">Technical</option>
        <option value="account">Account</option>
        <option value="general">General</option>
      </select>

      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="critical">Critical</option>
      </select>
    </div>

    <button type="submit">Submit Ticket</button>
  </form>
);

}

export default TicketForm;
