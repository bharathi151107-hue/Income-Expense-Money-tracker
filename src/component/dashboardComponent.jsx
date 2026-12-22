
import React, { useEffect, useState, useCallback } from "react";
import {
  Pill,
  CalendarCheck,
  Clock,
  Activity,
  Plus,
  ArrowRight,
  CheckCircle,
  RefreshCw
} from "lucide-react";
import api from "../api";

function DashboardComponent({ user, setPage }) {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get today's local date
  const getToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // Convert medicine date to YYYY-MM-DD
  const getDateKey = (date) => {
    if (!date) return "";

    const value = String(date);

    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
      return value.substring(0, 10);
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) return "";

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // Fetch medicine data
  const fetchMedicines = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/medicines");

      console.log("Dashboard API Response:", res.data);

      const data =
        res.data?.medicines ??
        res.data?.data?.medicines ??
        res.data?.data ??
        res.data;

      if (!Array.isArray(data)) {
        throw new Error("Invalid medicine data received from server.");
      }

      setMedicines(data);

    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load medicines."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  // Dashboard calculations
  const today = getToday();

  const todayMedicines = medicines.filter(
    (m) => getDateKey(m.date) === today
  );

  const upcomingMedicines = medicines.filter(
    (m) => getDateKey(m.date) > today
  );

  // Health Records = medicines marked as Taken
  const healthRecords = medicines.filter(
    (m) => String(m.status || "").toLowerCase() === "taken"
  );

  // Statistics
  const stats = [
    {
      title: "Total Medicines",
      value: medicines.length,
      subtitle: "All added medicines",
      icon: Pill,
      color: "teal",
      action: "list"
    },
    {
      title: "Today's Medicines",
      value: todayMedicines.length,
      subtitle: "Scheduled for today",
      icon: CalendarCheck,
      color: "blue",
      action: "today"
    },
    {
      title: "Upcoming Medicines",
      value: upcomingMedicines.length,
      subtitle: "Future schedules",
      icon: Clock,
      color: "orange",
      action: "upcoming"
    },
    {
      title: "Health Records",
      value: healthRecords.length,
      subtitle: "Medicines marked as Taken",
      icon: Activity,
      color: "purple",
      action: "records"
    }
  ];

  return (
    <div className="page-container">

      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div>
          <span className="welcome-tag">
            HEALTH OVERVIEW
          </span>

          <h1>
            Welcome back, {user?.name || "User"}!
          </h1>

          <p>
            Stay on track with your medicine schedule.
          </p>

          <button
            className="banner-btn"
            onClick={() => setPage("add")}
          >
            <Plus size={18} />
            Add Medicine
          </button>
        </div>

        <div className="banner-icon">
          <Pill size={75} />
        </div>
      </div>

      {/* Dashboard Heading */}
      <div className="section-title">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Monitor your medicine activities.</p>
        </div>

        <button
          className="text-btn"
          onClick={fetchMedicines}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="loading-text">
          Loading dashboard...
        </p>
      ) : (
        <>
          {error && (
            <div className="error-message">
              {error}
              <button onClick={fetchMedicines}>
                Try Again
              </button>
            </div>
          )}

          {!error && (
            <>
              {/* Statistics Cards */}
              <div className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      className="stat-card"
                      key={stat.title}
                      onClick={() => {
                        if (stat.action === "list") {
                          localStorage.setItem("medicineFilter", "all");
                          setPage("list");
                        } else if (stat.action === "today") {
                          localStorage.setItem("medicineFilter", "today");
                          setPage("list");
                        } else if (stat.action === "upcoming") {
                          localStorage.setItem("medicineFilter", "upcoming");
                          setPage("list");
                        } else if (stat.action === "records") {
                          localStorage.setItem("medicineFilter", "records");
                          setPage("list");
                        }
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      <div className={`stat-icon ${stat.color}`}>
                        <Icon size={25} />
                      </div>

                      <div>
                        <p>{stat.title}</p>
                        <h2>{stat.value}</h2>
                        <small>{stat.subtitle}</small>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Today's Medicine Schedule */}
              <div className="section-title recent-heading">
                <div>
                  <h2>Today's Medicine Schedule</h2>
                  <p>
                    Your medicines scheduled for today.
                  </p>
                </div>

                <button
                  className="text-btn"
                  onClick={() => {
                    localStorage.setItem("medicineFilter", "all");
                    setPage("list");
                  }}
                >
                  View All
                  <ArrowRight size={17} />
                </button>
              </div>

              <div className="table-card">
                {todayMedicines.length === 0 ? (
                  <div className="empty-state">
                    <CalendarCheck size={40} />

                    <h3>
                      No medicines scheduled today
                    </h3>

                    <p>
                      Your today's medicine schedule is empty.
                    </p>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Medicine Name</th>
                          <th>Dosage</th>
                          <th>Time</th>
                          <th>Frequency</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {todayMedicines.map((m) => (
                          <tr key={m._id}>
                            <td>
                              <strong>
                                {m.medicineName || m.name}
                              </strong>
                            </td>

                            <td>{m.dosage}</td>

                            <td>{m.time}</td>

                            <td>
                              {m.frequency || "Once"}
                            </td>

                            <td>
                              <span className="status-badge">
                                {m.status || "Pending"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Upcoming Medicines */}
              <div className="section-title recent-heading">
                <div>
                  <h2>Upcoming Medicines</h2>
                  <p>Medicines scheduled for future dates.</p>
                </div>
              </div>

              <div className="table-card">
                {upcomingMedicines.length === 0 ? (
                  <div className="empty-state">
                    <Clock size={35} />
                    <h3>No upcoming medicines</h3>
                    <p>No future medicine schedules found.</p>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Medicine Name</th>
                          <th>Dosage</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {upcomingMedicines.map((m) => (
                          <tr key={m._id}>
                            <td>{m.medicineName || m.name}</td>
                            <td>{m.dosage}</td>
                            <td>{getDateKey(m.date)}</td>
                            <td>{m.time}</td>
                            <td>{m.status || "Pending"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Health Records */}
              <div className="section-title recent-heading">
                <div>
                  <h2>Health Records</h2>
                  <p>Medicines you have marked as taken.</p>
                </div>
              </div>

              <div className="table-card">
                {healthRecords.length === 0 ? (
                  <div className="empty-state">
                    <Activity size={35} />
                    <h3>No health records yet</h3>
                    <p>
                      Medicines marked as Taken will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Medicine Name</th>
                          <th>Dosage</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {healthRecords.map((m) => (
                          <tr key={m._id}>
                            <td>{m.medicineName || m.name}</td>
                            <td>{m.dosage}</td>
                            <td>{getDateKey(m.date)}</td>
                            <td>{m.time}</td>
                            <td>
                              <CheckCircle size={16} />
                              Taken
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default DashboardComponent;
