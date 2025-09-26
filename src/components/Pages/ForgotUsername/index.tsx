import React, { useState, ChangeEvent, FormEvent } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { API } from "../../../api"; // your API helper
import { useNavigate } from "react-router-dom";

const ForgotUsername: React.FC = () => {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) {
      setError("⚠️ Email is required.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setUsername(null);

      const res = await axios.post(API.forgotUsername(), { email });
      setUsername(res.data.username);
    } catch (err: any) {
      setError(err.response?.data?.error || "❌ Unable to retrieve username.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-2xl font-bold mb-6 text-center"
        >
          Forgot Username
        </motion.h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <motion.input
            whileFocus={{ scale: 1.02 }}
            type="email"
            value={email}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setEmail(e.target.value)
            }
            placeholder="Enter your email"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}
          {username && (
            <p className="text-green-400 text-md text-center">
              ✅ Your username is: <b>{username}</b>
            </p>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-black text-white font-semibold rounded-md hover:bg-gray-900 transition"
          >
            {loading ? "Retrieving..." : "Get Username"}
          </motion.button>
        </form>

        <p className="mt-4 text-center text-sm">
          Remembered your username?{" "}
          <span
            className="text-blue-600 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Login here
          </span>
        </p>
      </div>
    </div>
  );
};

export default ForgotUsername;
