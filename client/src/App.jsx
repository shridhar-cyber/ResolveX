
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Ticket,
  Users,
  Bell,
  Settings,
  LogOut,
  Search,
  Plus,
  Headset,
} from "lucide-react";
import "./index.css";
import Login from "./pages/Login";
import { useAuth } from "./context/AuthContext";
import api from "./services/api";

function Dashboard() {
  const { user, logout } = useAuth();

  
  const [tickets, setTickets] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketError, setTicketError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAllTickets, setShowAllTickets] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [agentsLoading, setAgentsLoading] = useState(false);

  const [assignmentSubmitting, setAssignmentSubmitting] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [resolutionDetails, setResolutionDetails] = useState("");
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");



  const [detailsCommentsLoading, setDetailsCommentsLoading] = useState(false);
  const [detailsCommentsError, setDetailsCommentsError] = useState("");
  const [detailsCommentsLoaded, setDetailsCommentsLoaded] = useState([]);

  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [isInternal, setIsInternal] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Network",
    priority: "Medium",
  });

  const canShowInternal = user?.role === "agent" || user?.role === "admin";

  const canUserComment = (ticket) => {
    if (!ticket || !user) return false;

    const createdBy =
      ticket.createdBy?._id || ticket.createdBy?.id || ticket.createdBy;

    const assignedTo =
      ticket.assignedTo?._id || ticket.assignedTo?.id || ticket.assignedTo;

    if (user.role === "employee") {
      return String(createdBy) === String(user.id);
    }

    if (user.role === "agent") {
      return String(assignedTo) === String(user.id);
    }

    return user.role === "admin";
  };
  const fetchTickets = async () => {
    try {
      const response = await api.get("/tickets");
      setTickets(response.data.data.tickets || []);
    } catch (error) {
      setTicketError(
        error.response?.data?.message || "Failed to load tickets"
      );
    } finally {
      setTicketsLoading(false);
    }
  };

  const fetchActiveAgents = async () => {
    setAgentsLoading(true);
    setAssignmentError("");

    try {
      const response = await api.get("/agents");
      setAgents(response.data.data || []);
    } catch (error) {
      setAssignmentError(
        error.response?.data?.message || "Failed to load active agents"
      );
    } finally {
      setAgentsLoading(false);
    }
  };

  const handleAssignTicket = async () => {
    if (!selectedTicket || !selectedAgentId) {
      setAssignmentError("Please select an agent");
      return;
    }

    setAssignmentSubmitting(true);
    setAssignmentError("");
    setAssignmentSuccess("");

    try {
      await api.patch(`/tickets/${selectedTicket._id}/assign`, {
        agentId: selectedAgentId,
      });

      setAssignmentSuccess("Ticket assigned successfully");

      await handleViewTicket(selectedTicket._id);
      await fetchTickets();

      setSelectedAgentId("");
    } catch (error) {
      setAssignmentError(
        error.response?.data?.message || "Failed to assign ticket"
      );
    } finally {
      setAssignmentSubmitting(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedTicket || !newStatus) return;

    if (newStatus === "Resolved" && !resolutionDetails.trim()) {
      setStatusError("Please enter resolution details");
      return;
    }

    setStatusSubmitting(true);
    setStatusError("");
    setStatusSuccess("");

    try {
      const payload = {
        status: newStatus,
      };

      if (newStatus === "Resolved") {
        payload.resolutionDetails = resolutionDetails;
      }

      await api.patch(
        `/tickets/${selectedTicket._id}/status`,
        payload
      );

      setStatusSuccess("Ticket status updated successfully");
      setResolutionDetails("");

      await handleViewTicket(selectedTicket._id);
      await fetchTickets();
    } catch (error) {
      setStatusError(
        error.response?.data?.message || "Failed to update ticket status"
      );
    } finally {
      setStatusSubmitting(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    if (user?.role === "admin" && selectedTicket?._id) {
      fetchActiveAgents();

      const assignedAgentId =
        selectedTicket.assignedTo?._id ||
        selectedTicket.assignedTo?.id ||
        "";

      setSelectedAgentId(assignedAgentId);
      setAssignmentError("");
      setAssignmentSuccess("");
    }
  }, [selectedTicket?._id, user?.role]);

  const handleViewTicket = async (ticketId) => {
    setDetailsLoading(true);
    setDetailsError("");
    setDetailsCommentsLoading(true);
    setDetailsCommentsError("");
    setDetailsCommentsLoaded([]);
    setCommentError("");
    setCommentText("");
    setIsInternal(false);
    setSelectedTicket(null);

    try {
      const response = await api.get(`/tickets/${ticketId}`);

      const ticket =
        response.data.data.ticket || response.data.data;

      setSelectedTicket(ticket);
      setNewStatus(ticket.status);
      setStatusError("");
      setStatusSuccess("");
      setResolutionDetails("");

      try {
        const commentsResponse = await api.get(`/comments/${ticketId}`);

        const comments =
          commentsResponse.data.data.comments || [];

        setDetailsCommentsLoaded(
          user?.role === "employee"
            ? comments.filter((comment) => !comment.isInternal)
            : comments
        );
      } catch (commentsError) {
        setDetailsCommentsError(
          commentsError.response?.data?.message ||
          "Failed to load comments"
        );
      }
    } catch (error) {
      setDetailsError(
        error.response?.data?.message ||
        "Failed to load ticket details."
      );
    } finally {
      setDetailsLoading(false);
      setDetailsCommentsLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!selectedTicket || !commentText.trim()) {
      setCommentError("Comment cannot be empty");
      return;
    }

    setCommentSubmitting(true);
    setCommentError("");

    try {
      await api.post(`/comments/${selectedTicket._id}`, {
        message: commentText.trim(),
        isInternal: canShowInternal ? isInternal : false,
      });

      const commentsResponse = await api.get(
        `/comments/${selectedTicket._id}`
      );

      const comments =
        commentsResponse.data.data.comments || [];

      setDetailsCommentsLoaded(
        user?.role === "employee"
          ? comments.filter((comment) => !comment.isInternal)
          : comments
      );

      setCommentText("");
      setIsInternal(false);
    } catch (error) {
      setCommentError(
        error.response?.data?.message ||
        "Failed to add comment"
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleCommentTextChange = (e) => {
    setCommentText(e.target.value);
    setCommentError("");
  };

  const handleInternalChange = (e) => {
    setIsInternal(e.target.checked);
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setCreateError("");

    try {
      await api.post("/tickets", formData);

      const response = await api.get("/tickets");
      setTickets(response.data.data.tickets || []);

      setShowCreateModal(false);

      setFormData({
        title: "",
        description: "",
        category: "Network",
        priority: "Medium",
      });
    } catch (error) {
      setCreateError(
        error.response?.data?.message ||
        "Unable to create ticket."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stats =
    user?.role === "admin"
      ? [
          {
            label: "Total Tickets",
            value: tickets.length,
            change: "All system tickets",
          },
          {
            label: "Open Tickets",
            value: tickets.filter((t) => t.status === "Open").length,
            change: "Awaiting assignment",
          },
          {
            label: "Assigned Tickets",
            value: tickets.filter((t) => t.status === "Assigned").length,
            change: "Assigned to agents",
          },
          {
            label: "In Progress",
            value: tickets.filter((t) => t.status === "In Progress").length,
            change: "Currently being handled",
          },
        ]
      : user?.role === "agent"
      ? [
          {
            label: "Assigned Tickets",
            value: tickets.length,
            change: "Your assigned workload",
          },
          {
            label: "In Progress",
            value: tickets.filter((t) => t.status === "In Progress").length,
            change: "Currently handling",
          },
          {
            label: "Resolved",
            value: tickets.filter((t) => t.status === "Resolved").length,
            change: "Successfully resolved",
          },
          {
            label: "Closed",
            value: tickets.filter((t) => t.status === "Closed").length,
            change: "Completed tickets",
          },
        ]
      : [
          {
            label: "My Tickets",
            value: tickets.length,
            change: "Tickets you submitted",
          },
          {
            label: "Open Tickets",
            value: tickets.filter((t) => t.status === "Open").length,
            change: "Awaiting attention",
          },
          {
            label: "In Progress",
            value: tickets.filter((t) => t.status === "In Progress").length,
            change: "Being handled",
          },
          {
            label: "Resolved",
            value: tickets.filter((t) =>
              ["Resolved", "Closed"].includes(t.status)
            ).length,
            change: "Successfully completed",
          },
        ];
  
  const filteredTickets = tickets.filter((ticket) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      !query ||
      ticket.ticketNumber?.toLowerCase().includes(query) ||
      ticket.title?.toLowerCase().includes(query) ||
      ticket.description?.toLowerCase().includes(query) ||
      ticket.category?.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Tickets", icon: Ticket },
    { name: "Notifications", icon: Bell },
    ...(user?.role === "admin"
      ? [{ name: "Team", icon: Users }]
      : []),
    { name: "Settings", icon: Settings },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Headset size={23} />
          </div>

          <span>
            Resolve<span className="brand-highlight">X</span>
          </span>
        </div>

        

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <strong>{user?.name || "User"}</strong>
              <small>
                {user?.role
                  ? user.role.charAt(0).toUpperCase() +
                    user.role.slice(1)
                  : "Employee"}
              </small>
            </div>
          </div>

          <button className="logout" onClick={logout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="topbar-actions">
            <button className="icon-button">
              <Search size={19} />
            </button>

            <button className="icon-button">
              <Bell size={19} />
            </button>

            <button
              className="primary-button"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus size={18} />
              Create Ticket
            </button>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-card">
            <div>
              <span className="welcome-label">
                SUPPORT OVERVIEW
              </span>

              <h1>
                Good to see you, {user?.name?.split(" ")[0] || "there"}!
              </h1>

              <p>
                Track your support requests and stay updated with ResolveX.
              </p>
            </div>

            <div className="welcome-decoration">
              <Headset size={75} />
            </div>
          </div>

          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
                <small>{stat.change}</small>
              </div>
            ))}
          </div>

          <section className="tickets-section">
            <div className="section-header">
              <div>
                <h2>Recent Tickets</h2>
                <p>Your latest support requests</p>
              </div>

              <button
                className="secondary-button"
                onClick={() => setShowAllTickets(!showAllTickets)}
              >
                {showAllTickets ? "Show recent" : "View all tickets"}
              </button>
            </div>

            <div className="ticket-filters">
              <input
                type="text"
                placeholder="Search tickets by ID, title, description or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
                <option value="Reopened">Reopened</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            {ticketsLoading && <p>Loading tickets...</p>}

            {ticketError && (
              <p className="auth-error">{ticketError}</p>
            )}

            {!ticketsLoading &&
              !ticketError &&
              filteredTickets.length === 0 && (
                <p>No tickets found. Create your first support ticket!</p>
              )}

            {!ticketsLoading &&
              !ticketError &&
              filteredTickets.length > 0 && (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Ticket ID</th>
                        <th>Issue</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>SLA Deadline</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(showAllTickets
                        ? filteredTickets
                        : filteredTickets.slice(0, 5)
                      ).map((ticket) => (
                        <tr
                          key={ticket._id}
                          onClick={() =>
                            handleViewTicket(ticket._id)
                          }
                          style={{ cursor: "pointer" }}
                        >
                          <td className="ticket-id">
                            {ticket.ticketNumber}
                          </td>

                          <td>{ticket.title}</td>
                          <td>{ticket.category}</td>

                          <td>
                            <span
                              className={`priority ${ticket.priority.toLowerCase()}`}
                            >
                              {ticket.priority}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`status ${ticket.status
                                .toLowerCase()
                                .replace(/\s+/g, "-")}`}
                            >
                              {ticket.status}
                            </span>
                          </td>
                          <td>
                            {ticket.dueAt ? (
                              new Date(ticket.dueAt) < new Date() &&
                              !["Resolved", "Closed"].includes(ticket.status) ? (
                                <span className="status overdue">
                                  Overdue
                                </span>
                              ) : (
                                <span>
                                  {new Date(ticket.dueAt).toLocaleString()}
                                </span>
                              )
                            ) : (
                              "Not set"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </section>
        </section>

        {selectedTicket && (
          <div className="modal-overlay">
            <div className="modal-card ticket-details-card">
              <div className="section-header">
                <div>
                  <h2>Ticket Details</h2>
                  <p>View support request information</p>
                </div>

                <button
                  className="icon-button"
                  onClick={() => {
                    setSelectedTicket(null);
                    setDetailsError("");
                    setDetailsCommentsError("");
                    setCommentError("");
                    setCommentText("");
                    setIsInternal(false);
                  }}
                >
                  ×
                </button>
              </div>

              {detailsLoading && (
                <p>Loading ticket details...</p>
              )}

              {detailsError && (
                <p className="auth-error">{detailsError}</p>
              )}

              <div className="ticket-details-content">
                <div className="ticket-detail-header">
                  <span className="ticket-id">
                    {selectedTicket.ticketNumber}
                  </span>

                  <span
                    className={`status ${selectedTicket.status
                      ?.toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>

                <h2>{selectedTicket.title}</h2>

                <p className="ticket-description">
                  {selectedTicket.description}
                </p>

                <div className="ticket-info-grid">
                  <div>
                    <small>Category</small>
                    <strong>{selectedTicket.category}</strong>
                  </div>
                  {["admin", "agent"].includes(user?.role) && (
                    <div className="assignment-section">
                      <h3>Update Ticket Status</h3>

                      {statusError && (
                        <p className="auth-error">{statusError}</p>
                      )}

                      {statusSuccess && (
                        <p>{statusSuccess}</p>
                      )}

                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          disabled={statusSubmitting}
                        >
                          <option value="Assigned">Assigned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                          <option value="Reopened">Reopened</option>
                        </select>

                        <button
                          type="button"
                          className="primary-button"
                          onClick={handleUpdateStatus}
                          disabled={statusSubmitting || !newStatus || newStatus === selectedTicket.status}
                        >
                          {statusSubmitting ? "Updating..." : "Update Status"}
                        </button>
                      </div>

                      {newStatus === "Resolved" && (
                        <textarea
                          placeholder="Enter resolution details..."
                          value={resolutionDetails}
                          onChange={(e) => setResolutionDetails(e.target.value)}
                          rows={3}
                          style={{ width: "100%", marginTop: "12px" }}
                        />
                      )}
                    </div>
                  )}

                  <div>
                    <small>Priority</small>
                    <strong>{selectedTicket.priority}</strong>
                  </div>

                  <div>
                    <small>Assigned Agent</small>
                    <strong>
                      {selectedTicket.assignedTo?.name || "Not assigned"}
                    </strong>
                  </div>

                  <div>
                    <small>Created By</small>
                    <strong>
                      {selectedTicket.createdBy?.name || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <small>Created At</small>
                    <strong>
                      {selectedTicket.createdAt
                        ? new Date(selectedTicket.createdAt).toLocaleString()
                        : "Not available"}
                    </strong>
                  </div>

                  <div>
                    <small>Last Updated</small>
                    <strong>
                      {selectedTicket.updatedAt
                        ? new Date(selectedTicket.updatedAt).toLocaleString()
                        : "Not available"}
                    </strong>
                  </div>
                </div>

                                {user?.role === "admin" && (
                                  <div className="assignment-section">
                                    <h3>Assign Ticket</h3>

                                    {agentsLoading && <p>Loading agents...</p>}

                                    {assignmentError && (
                                      <p className="auth-error">{assignmentError}</p>
                                    )}

                                    {assignmentSuccess && (
                                      <p>{assignmentSuccess}</p>
                                    )}

                                    {!agentsLoading && (
                                      <div style={{ display: "flex", gap: "10px" }}>
                                        <select
                                          value={selectedAgentId}
                                          onChange={(e) =>
                                            setSelectedAgentId(e.target.value)
                                          }
                                        >
                                          <option value="">Select an agent</option>

                                          {agents.map((agent) => (
                                            <option key={agent._id} value={agent._id}>
                                              {agent.name} ({agent.email})
                                            </option>
                                          ))}
                                        </select>

                                        <button
                                          type="button"
                                          className="primary-button"
                                          onClick={handleAssignTicket}
                                          disabled={
                                            assignmentSubmitting ||
                                            !selectedAgentId ||
                                            agents.length === 0
                                          }
                                        >
                                          {assignmentSubmitting ? "Assigning..." : "Assign"}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}

                {selectedTicket.resolutionDetails && (
                  <div className="resolution-box">
                    <strong>Resolution Details</strong>
                    <p>{selectedTicket.resolutionDetails}</p>
                  </div>
                )}

                <div className="comments-section">
                  <div className="section-header">
                    <h3>Comments</h3>
                  </div>

                  {detailsCommentsLoading && (
                    <p>Loading comments...</p>
                  )}

                  {detailsCommentsError && (
                    <p className="auth-error">
                      {detailsCommentsError}
                    </p>
                  )}

                  {detailsCommentsLoaded.length > 0 && (
                    <div className="comments-list">
                      {detailsCommentsLoaded.map((comment) => (
                        <div
                          key={comment._id}
                          className={`comment-item ${
                            comment.isInternal ? "comment-internal" : ""
                          }`}
                        >
                          <div className="comment-author">
                            {comment.author?.name || "Unknown"}
                            {comment.isInternal && " · Internal"}
                          </div>

                          <div className="comment-message">
                            {comment.message}
                          </div>

                          <div className="comment-timestamp">
                            {new Date(comment.createdAt).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!detailsCommentsLoading &&
                    detailsCommentsLoaded.length === 0 && (
                      <p className="no-comments">No comments yet.</p>
                    )}
                </div>

                {canUserComment(selectedTicket) && (
                  <div className="add-comment-form">
                    <div className="section-header">
                      <h3>Add Comment</h3>
                    </div>

                    {commentSubmitting && (
                      <p>Adding comment...</p>
                    )}

                    {commentError && (
                      <p className="auth-error">{commentError}</p>
                    )}

                    <form
                      onSubmit={handleAddComment}
                      className="comment-form"
                      style={{ display: "flex", gap: "10px" }}
                    >
                      {canShowInternal && (
                        <label
                          htmlFor="internal-checkbox"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <input
                            id="internal-checkbox"
                            type="checkbox"
                            checked={isInternal}
                            onChange={handleInternalChange}
                          />
                          Internal
                        </label>
                      )}

                      <textarea
                        className="comment-input"
                        placeholder="Write a comment..."
                        rows={2}
                        value={commentText}
                        onChange={handleCommentTextChange}
                        required
                      />

                      <button
                        type="submit"
                        className="primary-button"
                        disabled={commentSubmitting}
                      >
                        {commentSubmitting ? "Posting..." : "Post"}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {showCreateModal && (
          <div className="modal-overlay">
            <div className="modal-card">
              <div className="section-header">
                <div>
                  <h2>Create Ticket</h2>
                  <p>Submit a new support request</p>
                </div>

                <button
                  className="icon-button"
                  onClick={() => setShowCreateModal(false)}
                >
                  ×
                </button>
              </div>

              {createError && (
                <p className="auth-error">{createError}</p>
              )}

              <form onSubmit={handleCreateTicket}>
                <input
                  type="text"
                  placeholder="Ticket title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      title: e.target.value,
                    })
                  }
                  required
                />

                <textarea
                  placeholder="Describe your issue"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  required
                />

                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value,
                    })
                  }
                >
                  <option value="Network">Network</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Software">Software</option>
                  <option value="Access">Access</option>
                  <option value="Other">Other</option>
                </select>

                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value,
                    })
                  }
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Ticket"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: 40 }}>Loading ResolveX...</div>;
  }

  if (!user) {
    return <Login />;
  }

  return <Dashboard />;
}

export default App;
