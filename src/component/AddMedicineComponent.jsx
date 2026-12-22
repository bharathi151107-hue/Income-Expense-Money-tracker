import React, { useState } from "react";
import {
  Pill,
  Calendar,
  Clock,
  FileText
} from "lucide-react";
import api from "../api";

function AddmedicineComponent({ onAdded }) {
  const [form, setForm] = useState({
    medicineName: "",
    dosage: "",
    date: "",
    hour: "09",
    minute: "00",
    period: "AM",
    frequency: "Daily",
    notes: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Convert 12-hour time to 24-hour format for MongoDB
    let hours = Number(form.hour);

    if (form.period === "PM" && hours !== 12) {
      hours += 12;
    }

    if (form.period === "AM" && hours === 12) {
      hours = 0;
    }

    const time = `${String(hours).padStart(2, "0")}:${form.minute}`;

    try {
      setLoading(true);

      await api.post("/medicines", {
        medicineName: form.medicineName,
        name: form.medicineName,
        dosage: form.dosage,
        date: form.date,
        time: time,
        frequency: form.frequency,
        notes: form.notes
      });

      alert("Medicine added successfully!");

      setForm({
        medicineName: "",
        dosage: "",
        date: "",
        hour: "09",
        minute: "00",
        period: "AM",
        frequency: "Daily",
        notes: ""
      });

      if (onAdded) {
        onAdded();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add medicine."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">

      <div className="section-title">
        <div>
          <span className="welcome-tag">
            MEDICINE MANAGEMENT
          </span>
          <h1>Add New Medicine</h1>
          <p>Enter your medicine details and schedule.</p>
        </div>
      </div>

      <div className="form-card">

        <div className="form-card-heading">
          <div className="form-heading-icon">
            <Pill size={25} />
          </div>
          <div>
            <h2>Medicine Information</h2>
            <p>Fill in the details below.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">
              <label>Medicine Name *</label>
              <input
                name="medicineName"
                placeholder="Enter medicine name"
                value={form.medicineName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Dosage *</label>
              <input
                name="dosage"
                placeholder="Example: 500 mg"
                value={form.dosage}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <Calendar size={16} />
                Medicine Date *
              </label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            {/* AM / PM Time Selector */}
            <div className="form-group">
              <label>
                <Clock size={16} />
                Medicine Time *
              </label>

              <div className="time-select-group">

                <select
                  name="hour"
                  value={form.hour}
                  onChange={handleChange}
                  required
                >
                  {Array.from({ length: 12 }, (_, i) => {
                    const hour = String(i + 1).padStart(2, "0");
                    return (
                      <option key={hour} value={hour}>
                        {hour}
                      </option>
                    );
                  })}
                </select>

                <span>:</span>

                <select
                  name="minute"
                  value={form.minute}
                  onChange={handleChange}
                  required
                >
                  {Array.from({ length: 60 }, (_, i) => {
                    const minute = String(i).padStart(2, "0");
                    return (
                      <option key={minute} value={minute}>
                        {minute}
                      </option>
                    );
                  })}
                </select>

                <select
                  name="period"
                  value={form.period}
                  onChange={handleChange}
                  required
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>

              </div>
            </div>

            <div className="form-group full-width">
              <label>Frequency *</label>
              <select
                name="frequency"
                value={form.frequency}
                onChange={handleChange}
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Once">Once</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>
                <FileText size={16} />
                Additional Notes
              </label>
              <textarea
                name="notes"
                placeholder="Enter additional information..."
                value={form.notes}
                onChange={handleChange}
                rows="4"
              />
            </div>

          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Medicine"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default AddmedicineComponent;