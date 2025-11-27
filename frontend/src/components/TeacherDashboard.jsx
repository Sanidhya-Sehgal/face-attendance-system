import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

const TeacherDashboard = ({ user }) => {
  const token = localStorage.getItem("token");
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` }
  });

  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({ name: "", code: "" });
  const [activeSessions, setActiveSessions] = useState({});
  const [attendanceRecords, setAttendanceRecords] = useState({});

  // ------------------ LOAD CLASSES ------------------
  const loadClasses = async () => {
    const res = await api.get("/classes/");
    setClasses(res.data);
  };

  // ------------------ LOAD ACTIVE SESSIONS ------------------
  const loadActiveSessions = async () => {
    const result = {};
    for (let cls of classes) {
      // find active session
      const sessionRes = await api.get(`/attendance/records/${cls.id}`).catch(() => null);
      result[cls.id] = sessionRes?.data || null;
    }
    setActiveSessions(result);
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  // ------------------ CREATE CLASS ------------------
  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/classes/", form);
    setForm({ name: "", code: "" });
    loadClasses();
  };

  // ------------------ START SESSION ------------------
  const startSession = async (classId) => {
    try {
      const res = await api.post(`/attendance/start/${classId}`);
      alert(`Session Started! Session ID: ${res.data.id}`);
      setActiveSessions((prev) => ({
        ...prev,
        [classId]: res.data
      }));
    } catch (err) {
      alert("Could not start session");
      console.error(err);
    }
  };

  // ------------------ STOP SESSION ------------------
  const stopSession = async (sessionId, classId) => {
    await api.post(`/attendance/stop/${sessionId}`);
    alert("Session stopped");
    setActiveSessions((prev) => ({
      ...prev,
      [classId]: null
    }));
  };

  // ------------------ VIEW ATTENDANCE ------------------
  const viewAttendance = async (sessionId, classId) => {
    const res = await api.get(`/attendance/records/${sessionId}`);
    setAttendanceRecords((prev) => ({
      ...prev,
      [classId]: res.data
    }));
  };

  return (
    <div className="card">
      <h2>Teacher Dashboard</h2>
      <p>Welcome, {user.name}</p>

      <h3>Create New Class</h3>
      <form onSubmit={handleCreate}>
        <input
          name="name"
          placeholder="Class Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="code"
          placeholder="Class Code"
          value={form.code}
          onChange={handleChange}
          required
        />
        <button>Create Class</button>
      </form>

      <h3>Your Classes</h3>
      <ul>
        {classes.map((c) => (
          <li key={c.id} style={{ marginBottom: "10px" }}>
            <strong>{c.name}</strong> ({c.code})
            <br />

            {/* SESSION STATUS */}
            {activeSessions[c.id] ? (
              <div style={{ color: "green", marginTop: "5px" }}>
                🔵 Session Active — ID: {activeSessions[c.id].id}
                <br />
                <button
                  style={{ marginTop: "8px", padding: "4px 8px", background: "#b91c1c", color: "white" }}
                  onClick={() => stopSession(activeSessions[c.id].id, c.id)}
                >
                  Stop Session
                </button>

                <button
                  style={{
                    marginLeft: "10px",
                    padding: "4px 8px",
                    background: "#1e3a8a",
                    color: "white"
                  }}
                  onClick={() => viewAttendance(activeSessions[c.id].id, c.id)}
                >
                  View Attendance
                </button>

                {/* Attendance records */}
                {attendanceRecords[c.id] && (
                  <div style={{ marginTop: "10px", background: "#f1f5f9", padding: "10px", borderRadius: "5px" }}>
                    <h4>Attendance</h4>
                    <ul>
                      {attendanceRecords[c.id].map((rec) => (
                        <li key={rec.id}>
                          Student ID: {rec.student_id} — Time: {rec.timestamp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <button
                style={{ marginTop: "8px", padding: "4px 8px" }}
                onClick={() => startSession(c.id)}
              >
                Start Attendance Session
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TeacherDashboard;
