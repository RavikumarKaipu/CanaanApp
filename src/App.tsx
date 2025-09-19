import React, { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Home from "./components/Home";
import ProfileDetails from "./components/ProfileDetails";

import Footer from "./components/Footer";
import Login from "./components/Pages/Login";
import Signup from "./components/Pages/Signup";
import Navbar from "./components/Navbar";

import { User } from "../src/components/types/User";
import PetProfileForm from "./components/Pages/Profile";
import ForgotPassword from "./components/Pages/ForgotPassword";

const App: React.FC = () => {


  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState<User | null>(null);


  const navigate=useNavigate()

  const handleLoginSuccess = (user: User) => {
    setIsLoggedIn(true);
    setUserData(user);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserData(null);
  };

  const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return isLoggedIn && userData ? <>{children}</> : <Navigate to="/" />;
  };

  return (
    <>
      <Navbar isLoggedIn={isLoggedIn} onLogout={handleLogout} />

        <div className="min-h-screen">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
            <Route path="/signup" element={<Signup />} />
           <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col items-center py-10 px-4">
        <div className="w-full max-w-3xl">
          {/* Pass email instead of user */}
          {userData && <ProfileDetails email={userData.email!} />}
        </div>
      </div>
    </ProtectedRoute>
  }
/>

           <Route path="/profile-form" element={ <PetProfileForm />}/>
           <Route path="/forgot-password" element={<ForgotPassword onBack={() => navigate("/login")} />} />


          </Routes>
        </div>
      <Footer />
    </>
  );
};

export default App;
