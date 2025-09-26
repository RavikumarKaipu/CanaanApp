import React, { useRef, useState } from "react";
import CryptoJS from "crypto-js";
import { motion } from "framer-motion";
import {
  Switch,
  Button,
  TextField,
  Slider,
  FormControlLabel,
  Checkbox,
  Card,
  CardContent,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Delete,
  Lock,
  Bell,
  Settings,
  Settings2,
  Eye,
  EyeOff,
} from "lucide-react";
import axios from "axios";
import { API } from "../../../api";
import { User } from "../../types/User";

interface SettingsPageProps {
  userId?: string | number;
  userData?: User | null;
}

const passwordRules = [
  { id: 1, label: "At least 8 characters", test: (pw: string) => pw.length >= 8 },
  { id: 2, label: "At least one uppercase letter", test: (pw: string) => /[A-Z]/.test(pw) },
  { id: 3, label: "At least one number", test: (pw: string) => /\d/.test(pw) },
  { id: 4, label: "At least one special character (!@#$%^&*)", test: (pw: string) => /[!@#$%^&*]/.test(pw) },
];

const SettingsPage: React.FC<SettingsPageProps> = ({userData}) => {
  const accountRef = useRef<HTMLDivElement | null>(null);
  const notificationsRef = useRef<HTMLDivElement | null>(null);
  const securityRef = useRef<HTMLDivElement | null>(null);
  const preferencesRef = useRef<HTMLDivElement | null>(null);
  const subscriptionRef = useRef<HTMLDivElement | null>(null);
  const dangerRef = useRef<HTMLDivElement | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageColor, setMessageColor] = useState<"red" | "green" | "">("");


  const username = userData?.username || "";
  const email = userData?.email || "";

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    appNotifications: true,
  });

  const [preferences, setPreferences] = useState({
    darkMode: false,
    autoSave: true,
    compactView: false,
    textSize: 14,
  });

  const scrollToRef = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const panelVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("⚠️ All fields are required.");
      setMessageColor("red");
      return;
    }

    // ✅ Verify current password using localStorage encrypted password
    const storedEncryptedPassword = localStorage.getItem("passwordEncrypt");
    if (storedEncryptedPassword) {
      const bytes = CryptoJS.AES.decrypt(storedEncryptedPassword, "your-secret-key"); // replace with your secret key
      const decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);

      if (currentPassword !== decryptedPassword) {
        setMessage("⚠️ Current password is incorrect.");
        setMessageColor("red");
        return;
      }
    //   if(currentPassword===decryptedPassword){
    //     setMessage("⚠️ New Password is does not match to Old Password")
    //     setMessageColor("red");
    //     return;
    //   }
    }

    if (newPassword !== confirmPassword) {
      setMessage("⚠️ New password & confirm password do not match.");
      setMessageColor("red");
      return;
    }

    const allValid = passwordRules.every((rule) => rule.test(newPassword));
    if (!allValid) {
      setMessage("⚠️ Password does not meet all security requirements.");
      setMessageColor("red");
      return;
    }

    try {
      setLoading(true);
      setMessage(null);
      const response = await axios.post(API.updatePassword(), {
        email,
        currentPassword,
        newPassword,
      });

      setMessage(response.data.message || "✅ Password updated successfully!");
      setMessageColor("green");
      

      // ✅ Update localStorage with new encrypted password
      const encryptedNewPassword = CryptoJS.AES.encrypt(newPassword, "your-secret-key").toString();
      localStorage.setItem("passwordEncrypt", encryptedNewPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setMessage(error.response?.data?.error || "❌ Failed to update password.");
      setMessageColor("red");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-1/4 hidden lg:flex flex-col bg-gradient-to-b from-blue-900 to-black text-white p-6 space-y-4 shadow-lg sticky top-0 h-screen">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2 mb-6">
          <Settings /> Settings
        </h1>
        {[
          { label: "Account", ref: accountRef },
          { label: "Notifications", ref: notificationsRef },
          { label: "Security", ref: securityRef },
          { label: "Preferences", ref: preferencesRef },
          { label: "Subscription", ref: subscriptionRef },
          { label: "Danger Zone", ref: dangerRef },
        ].map((item) => (
          <Button
            key={item.label}
            variant="contained"
            fullWidth
            className="bg-black hover:bg-blue-700 transition-all duration-300"
            onClick={() => scrollToRef(item.ref)}
          >
            {item.label}
          </Button>
        ))}
      </aside>

      {/* Main Content */}
      <main className="w-full lg:w-3/4 p-10 space-y-12 overflow-y-auto h-screen">
        {/* Account Info */}
        <motion.div
          ref={accountRef}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="p-8 rounded-2xl shadow-lg text-white hover:shadow-2xl transition-shadow duration-300"
        >
          <h2 className="text-2xl font-bold mb-6 text-black">Account Info</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <TextField
              label="Username"
              value={username}
              fullWidth
              variant="filled"
              InputLabelProps={{ shrink: true }}
              InputProps={{ className: "bg-white rounded", readOnly: true }}
            />
            <TextField
              label="Email"
              value={email}
              fullWidth
              variant="filled"
              InputLabelProps={{ shrink: true }}
              InputProps={{ className: "bg-white rounded", readOnly: true }}
            />
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          ref={notificationsRef}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
        >
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-6">
            <Bell /> Notifications
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {Object.entries(notifications).map(([key, value]) => (
              <Card key={key} className="shadow-md">
                <CardContent className="flex items-center justify-between">
                  <span className="capitalize font-medium">
                    {key.replace(/([A-Z])/g, " $1")}
                  </span>
                  <Switch
                    checked={value}
                    onChange={() =>
                      setNotifications({ ...notifications, [key]: !value })
                    }
                    color="primary"
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Security */}
        <motion.div
          ref={securityRef}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
        >
          <h2 className="text-2xl font-bold flex items-center gap-2 mb-6 text-orange-500">
            <Lock /> Security
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <TextField
              label="Current Password"
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              fullWidth
              variant="filled"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowCurrent(!showCurrent)}>
                      {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="New Password"
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              variant="filled"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowNew(!showNew)}>
                      {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Confirm Password"
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              fullWidth
              variant="filled"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirm(!showConfirm)}>
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="contained"
              color="primary"
              className="col-span-2"
              onClick={handleUpdatePassword}
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password"}
            </Button>
          </div>

          {/* Password Rules */}
          {newPassword && (
            <div className="mt-4 space-y-1 text-sm">
              {passwordRules.map((rule) => {
                const valid = rule.test(newPassword);
                return (
                  <p
                    key={rule.id}
                    className={valid ? "text-green-600" : "text-red-600"}
                  >
                    {valid ? "✅" : "❌"} {rule.label}
                  </p>
                );
              })}
            </div>
          )}

          {message && (
            <p
              className={`mt-4 text-md font-medium ${
                messageColor === "green" ? "text-green-600" : "text-red-600"
              }`}
            >
              {message}
            </p>
          )}
        </motion.div>

        {/* Preferences */}
        <motion.div
          ref={preferencesRef}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
        >
          <h2 className="text-2xl font-bold flex items-center gap-2 mb-6">
            <Settings2 /> Manage Preferences
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-md">
              <CardContent>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={preferences.darkMode}
                      onChange={() =>
                        setPreferences({
                          ...preferences,
                          darkMode: !preferences.darkMode,
                        })
                      }
                    />
                  }
                  label="Enable Dark Mode"
                />
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardContent>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={preferences.autoSave}
                      onChange={() =>
                        setPreferences({
                          ...preferences,
                          autoSave: !preferences.autoSave,
                        })
                      }
                    />
                  }
                  label="Enable Auto Save"
                />
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardContent>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={preferences.compactView}
                      onChange={() =>
                        setPreferences({
                          ...preferences,
                          compactView: !preferences.compactView,
                        })
                      }
                    />
                  }
                  label="Compact View"
                />
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardContent>
                <p className="font-medium mb-2">
                  Text Size: {preferences.textSize}px
                </p>
                <Slider
                  min={10}
                  max={24}
                  value={preferences.textSize}
                  onChange={(e, val) =>
                    setPreferences({ ...preferences, textSize: val as number })
                  }
                  valueLabelDisplay="auto"
                />
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Subscription */}
        <motion.div
          ref={subscriptionRef}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
        >
          <h2 className="text-2xl font-bold mb-4">Subscription</h2>
          <div className="flex flex-col md:flex-row md:justify-between gap-4">
            <div className="bg-gray-100 p-6 rounded-lg shadow-md">
              <p className="font-semibold">Plan: Premium</p>
              <p>Renewal: 12/12/2025</p>
            </div>
            <Button
              variant="contained"
              color="primary"
              className="bg-blue-700 hover:bg-blue-600 h-10"
            >
              Manage Subscription
            </Button>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          ref={dangerRef}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-orange-50 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
        >
          <h2 className="text-2xl font-bold text-red-700 mb-4">Danger Zone</h2>
          <Button
            variant="contained"
            color="error"
            startIcon={<Delete />}
            onClick={() => alert("Account deletion triggered")}
          >
            Delete Account
          </Button>
        </motion.div>
      </main>
    </div>
  );
};

export default SettingsPage;
