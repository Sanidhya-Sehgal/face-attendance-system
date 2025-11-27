import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

const StudentDashboard = ({ user }) => {
  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` }
  });

  const [allClasses, setAllClasses] = useState([]);
  const [enrolledClasses, setEnrolledClasses] = useState([]);
  const [activeSessions, setActiveSessions] = useState({});

  // ------------------ LOAD ACTIVE SESSIONS ------------------
  const loadActiveSessions = async (classesList) => {
    const sessionMap = {};

    for (let cls of classesList) {
      try {
        const res = await api.get(`/attendance/active/${cls.id}`);

        if (res.data && res.data.id) {
          sessionMap[cls.id] = res.data.id; // store session ID
        }
      } catch (err) {
        console.log("No active session for class", cls.id);
      }
    }

    setActiveSessions(sessionMap);
  };

  // ------------------ LOAD CLASSES + ENROLLMENTS ------------------
  const loadData = async () => {
    try {
      const resClasses = await api.get("/classes/");
      setAllClasses(resClasses.data);

      const resEnrolled = await api.get("/classes/enrolled");
      setEnrolledClasses(resEnrolled.data);

      await loadActiveSessions(resClasses.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const enrolledIds = new Set(enrolledClasses.map((c) => c.id));

  // ------------------ JOIN CLASS ------------------
  const joinClass = async (id) => {
    await api.post(`/classes/${id}/enroll`);
    alert("Enrolled!");
    loadData();
  };

  // ------------------ MARK ATTENDANCE ------------------
  const markAttendance = async (sessionId) => {
    try {
      await api.post(`/attendance/mark/${sessionId}`);
      alert("Attendance Marked Successfully!");
    } catch (err) {
      alert(err?.response?.data?.detail || "Failed to mark attendance");
    }
  };

  return (
    <div className="card">
      <h2>Student Dashboard</h2>
      <p>
        Welcome, {user.name} ({user.roll_no})
      </p>

      <h3>Available Classes</h3>
      <ul>
        {allClasses.map((cls) => (
          <li key={cls.id} style={{ marginBottom: "10px" }}>
            {cls.name} ({cls.code})

            {/* Enrollment */}
            {!enrolledIds.has(cls.id) ? (
              <button
                onClick={() => joinClass(cls.id)}
                style={{ marginLeft: "10px", padding: "4px 8px" }}
              >
                Join
              </button>
            ) : (
              <strong style={{ marginLeft: "10px", color: "green" }}>
                ✔ Enrolled
              </strong>
            )}

            {/* If session active → Mark Attendance */}
            {activeSessions[cls.id] && (
              <button
                style={{
                  marginLeft: "10px",
                  padding: "4px 8px",
                  background: "#1e40af",
                  color: "white"
                }}
                onClick={() => markAttendance(activeSessions[cls.id])}
              >
                Mark Attendance
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StudentDashboard;
