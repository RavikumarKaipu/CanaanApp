import React, { useState, ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { User } from "../../types/User";
import { API } from "../../../api";

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { username, password } = loginData;

    if (!username || !password) {
      setErrors("⚠️ Both fields are required.");
      return;
    }

    try {
      setLoading(true);
      setErrors(null);

      // Call backend
      const response = await axios.post(API.login(), { username, password });

      // Backend returns { message, user, token }
      const { user, token } = response.data;

      // Save token in cookie
      Cookies.set("token", token, { expires: 7, secure: true, sameSite: "strict" });

      // Save email in localStorage for ProfileDetails
     if (user?.id) localStorage.setItem("userId", user.id.toString());

      // Notify parent
      onLoginSuccess({ ...user, token });

      // Navigate to HOME page after login
      navigate("/");
    } catch (err: any) {
      setErrors(err.response?.data?.error || "❌ Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="username"
            value={loginData.username}
            onChange={handleChange}
            placeholder="Username"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            name="password"
            value={loginData.password}
            onChange={handleChange}
            placeholder="Password"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors && <p className="text-red-500 text-md">{errors}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-blue-700 text-white font-semibold rounded-md hover:bg-blue-900 transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm">
          <span
            className="text-blue-600 font-bold cursor-pointer"
            onClick={() => navigate("/forgot-password")}
          >
            Forgot Password?
          </span>
        </p>
        <p className="mt-4 text-center text-sm">
          Don’t have an account?{" "}
          <span
            className="text-blue-600 font-bold cursor-pointer"
            onClick={() => navigate("/signup")}
          >
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
