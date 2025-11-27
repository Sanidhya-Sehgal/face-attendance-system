import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

const RegisterForm = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    roll_no: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        roll_no: form.role === "student" ? form.roll_no : null,
      };
      const res = await axios.post(`${API_BASE_URL}/users/register`, payload);
      setMessage(`Registered: ${res.data.name} (${res.data.role})`);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <div className="card">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>

        {form.role === "student" && (
          <input
            name="roll_no"
            placeholder="Roll Number"
            value={form.roll_no}
            onChange={handleChange}
            required
          />
        )}

        <button type="submit">Register</button>
      </form>
      {message && <p className="msg">{message}</p>}
    </div>
  );
};

export default RegisterForm;
