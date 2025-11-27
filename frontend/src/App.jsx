import React, { useState, useEffect } from "react";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import TeacherDashboard from "./components/TeacherDashboard";
import StudentDashboard from "./components/StudentDashboard";
import "./index.css";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <div className="container">
      <h1>Face Recognition Attendance System</h1>
      <p style={{ marginBottom: "20px" }}>
        Prototype – Authentication, Roles, Class Management
      </p>

      {!user && (
        <>
          <div className="grid">
            <RegisterForm />
            <LoginForm onLogin={setUser} />
          </div>
        </>
      )}

      {user && (
        <>
          <div style={{ marginBottom: "16px" }}>
            <button onClick={handleLogout}>Logout</button>
          </div>
          {user.role === "teacher" ? (
            <TeacherDashboard user={user} />
          ) : (
            <StudentDashboard user={user} />
          )}
        </>
      )}
    </div>
  );
}

export default App;
