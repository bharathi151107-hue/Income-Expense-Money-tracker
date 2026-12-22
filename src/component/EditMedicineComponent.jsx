import React, { useEffect, useState } from "react";
import { Pill, Calendar, Clock } from "lucide-react";
import api from "../api";

function EditmedicineComponent({ medicineId, onUpdated, onCancel }) {
  const [form, setForm] = useState({
    medicineName: "",
    dosage: "",
    date: "",
    time: "",
    frequency: "Daily",
    notes: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const res = await api.get(`/medicines/${medicineId}`);
        const m = res.data.medicine || res.data;

        setForm({
          medicineName: m.medicineName || m.name || "",
          dosage: m.dosage || "",
          date: m.date ? String(m.date).slice(0, 10) : "",
          time: m.time || "",
          frequency: m.frequency || "Daily",
          notes: m.notes || ""
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load medicine."
        );
      } finally {
        setLoading(false);
      }
    };

    if (medicineId) fetchMedicine();
  }, [medicineId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      await api.put(`/medicines/${medicineId}`, {
        ...form,
        name: form.medicineName
      });

      alert("Medicine updated successfully!");
      onUpdated();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update medicine."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-container">Loading medicine...</div>;
  }

  return (
    <div className="page-container">
      <div className="section-title">
        <div>
          <span className="welcome-tag">MEDICINE MANAGEMENT</span>
          <h1>Edit Medicine</h1>
          <p>Update your medicine information.</p>
        </div>
      </div>

      <div className="form-card">
        <div className="form-card-heading">
          <div className="form-heading-icon">
            <Pill size={25} />
          </div>
          <div>
            <h2>Update Medicine Details</h2>
            <p>Make changes to your schedule.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Medicine Name *</label>
              <input
                name="medicineName"
                value={form.medicineName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Dosage *</label>
              <input
                name="dosage"
                value={form.dosage}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label><Calendar size={16} /> Medicine Date *</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label><Clock size={16} /> Medicine Time *</label>
              <input
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Frequency</label>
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
              <label>Additional Notes</label>
              <textarea
                name="notes"
                rows="4"
                value={form.notes}
                onChange={handleChange}
                placeholder="Additional information..."
              />
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-btn"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Medicine"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditmedicineComponent;