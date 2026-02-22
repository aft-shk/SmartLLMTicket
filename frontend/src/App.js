import { useState, useEffect } from "react";
import TicketForm from "./components/TicketForm";
import TicketList from "./components/TicketList";
import Filters from "./components/Filters";
import DashboardStats from "./components/DashboardStats";
import API from "./api";
import "./App.css";

function App() {
  const [tickets, setTickets] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);


  const fetchTickets = async (filters = {}) => {
    const res = await API.get("tickets/", { params: filters });
    setTickets(res.data);
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleNewTicket = async () => {
    await fetchTickets();
    setRefreshKey(prev => prev + 1);
  };

  const handleStatusUpdate = async () => {
    await fetchTickets();
    setRefreshKey(prev => prev + 1);
  };

  const handleFilter = (filters) => {
    fetchTickets(filters);
  };

  return (
    <div className="container">
      <h1>Support Ticket System</h1>

      <TicketForm onTicketCreated={handleNewTicket} />

      <Filters onFilter={handleFilter} />

      <TicketList
        tickets={tickets}
        onStatusUpdate={handleStatusUpdate}
      />

      <DashboardStats refreshTrigger={refreshKey} />
    </div>
  );
}

export default App;
