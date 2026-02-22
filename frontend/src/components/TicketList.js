import API from "../api";

function TicketList({ tickets, onStatusUpdate }) {
  const updateStatus = async (id, newStatus) => {
    const res = await API.patch(`tickets/${id}/`, {
      status: newStatus,
    });

    onStatusUpdate(res.data);
  };

  return (
    <div>
      <h2>All Tickets</h2>

      {tickets.length === 0 && <p>No tickets yet...</p>}

      {tickets.map((ticket) => (
        <div key={ticket.id} className="ticket-card">
          <div className="ticket-header">
            <h3>{ticket.title}</h3>
            <span className={`priority ${ticket.priority}`}>
              {ticket.priority}
            </span>
          </div>

          <p className="ticket-desc">
            {ticket.description.length > 120
              ? ticket.description.slice(0, 120) + "..."
              : ticket.description}
          </p>

          <div className="ticket-meta">
            <span>Category: {ticket.category}</span>

            <select
              value={ticket.status}
              onChange={(e) => updateStatus(ticket.id, e.target.value)}
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TicketList;
