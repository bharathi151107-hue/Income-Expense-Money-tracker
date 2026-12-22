
import React, { useEffect, useState } from "react";
import {
  Pill,
  Search,
  Edit,
  Trash2,
  CalendarDays,
  CheckCircle,
  XCircle
} from "lucide-react";

import api from "../api";

function MedicineListComponent({ onEdit }) {

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get today's date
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

  // Fetch Medicines
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/medicines");

      setMedicines(
        Array.isArray(res.data.medicines)
          ? res.data.medicines
          : []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load medicines."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // Update Medicine Status
  const updateMedicineStatus = async (id, status) => {
    try {

      await api.put(`/medicines/${id}`, {
        status: status
      });

      setMedicines((prev) =>
        prev.map((medicine) =>
          medicine._id === id
            ? { ...medicine, status: status }
            : medicine
        )
      );

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Unable to update medicine status."
      );

    }
  };

  // Delete Medicine
  const handleDelete = async (id) => {

    if (
      !window.confirm(
        "Are you sure you want to delete this medicine?"
      )
    ) {
      return;
    }

    try {

      await api.delete(`/medicines/${id}`);

      setMedicines((prev) =>
        prev.filter((medicine) => medicine._id !== id)
      );

      alert("Medicine deleted successfully!");

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Unable to delete medicine."
      );

    }
  };

  // Today and Upcoming Filter
  const today = getToday();
  const filterType = localStorage.getItem("medicineFilter") || "all";

  // Search and Filter Medicines
  const filteredMedicines = medicines.filter((medicine) => {

    const matchesSearch = (
      medicine.medicineName || medicine.name || ""
    )
      .toLowerCase()
      .includes(search.toLowerCase());

    const medicineDate = getDateKey(medicine.date);

    const matchesDate =
      filterType === "today"
        ? medicineDate === today
        : filterType === "upcoming"
        ? medicineDate > today
        : true;

    return matchesSearch && matchesDate;
  });

  return (

    <div className="page-container">

      {/* Page Heading */}
      <div className="section-title">

        <div>
          <span className="welcome-tag">
            YOUR HEALTH RECORDS
          </span>

          <h1>Medicine List</h1>

          <p>
            Manage all your medicines in one place.
          </p>
        </div>

        <div className="medicine-total">
          <Pill size={20} />
          {medicines.length} Medicines
        </div>

      </div>

      {/* Search Box */}
      <div className="search-box">

        <Search size={19} />

        <input
          type="text"
          placeholder="Search medicine by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {/* Medicine Table */}
      <div className="table-card">

        {loading ? (

          <div className="empty-state">
            Loading medicines...
          </div>

        ) : error ? (

          <div className="error-message">
            {error}
            <button onClick={fetchMedicines}>
              Retry
            </button>
          </div>

        ) : filteredMedicines.length === 0 ? (

          <div className="empty-state">
            <Pill size={42} />

            <h3>No medicines found</h3>

            <p>
              Add a medicine or change your search.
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
                  <th>Date</th>
                  <th>Frequency</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredMedicines.map((medicine) => (

                  <tr key={medicine._id}>

                    {/* Medicine Name */}
                    <td>

                      <div className="medicine-name">

                        <div className="small-pill">
                          <Pill size={17} />
                        </div>

                        {medicine.medicineName || medicine.name}

                      </div>

                    </td>

                    {/* Dosage */}
                    <td>
                      {medicine.dosage || "-"}
                    </td>

                    {/* Time */}
                    <td>

                      <span className="time-label">

                        <CalendarDays size={14} />

                        {medicine.time || "-"}

                      </span>

                    </td>

                    {/* Date */}
                    <td>

                      {medicine.date
                        ? new Date(
                            medicine.date
                          ).toLocaleDateString("en-IN")
                        : "-"}

                    </td>

                    {/* Frequency */}
                    <td>

                      <span className="status-badge">
                        {medicine.frequency || "Daily"}
                      </span>

                    </td>

                    {/* Status */}
                    <td>

                      <span
                        className={`status-badge ${
                          medicine.status === "Taken"
                            ? "taken-status"
                            : "pending-status"
                        }`}
                      >

                        {medicine.status || "Pending"}

                      </span>

                    </td>

                    {/* Actions */}
                    <td>

                      {medicine.status === "Taken" ? (

                        <span className="no-action">
                          -
                        </span>

                      ) : (

                        <div className="action-buttons">

                          {/* Taken */}
                          <button
                            className="taken-action"
                            title="Taken"
                            onClick={() =>
                              updateMedicineStatus(
                                medicine._id,
                                "Taken"
                              )
                            }
                          >
                            <CheckCircle size={17} />
                          </button>

                          {/* Not Taken */}
                          <button
                            className="not-taken-action"
                            title="Not Taken"
                            onClick={() =>
                              updateMedicineStatus(
                                medicine._id,
                                "Pending"
                              )
                            }
                          >
                            <XCircle size={17} />
                          </button>

                          {/* Edit */}
                          <button
                            className="edit-action"
                            title="Edit"
                            onClick={() =>
                              onEdit(medicine._id)
                            }
                          >
                            <Edit size={17} />
                          </button>

                          {/* Delete */}
                          <button
                            className="delete-action"
                            title="Delete"
                            onClick={() =>
                              handleDelete(medicine._id)
                            }
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );
}

export default MedicineListComponent;
