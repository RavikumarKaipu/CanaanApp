import React from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Footer from "./components/Footer";
import { FaWhatsapp } from "react-icons/fa";
import "./App.css";
import Gallery from "./components/Gallery";

function App() {
  return (
    <>
      <Navbar />
      <Home />
      <Gallery/>
      <Footer />

      {/* WhatsApp Floating Button - always visible */}
      <a
        href="https://wa.me/919876543210" // replace with your number
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
      > 
        <FaWhatsapp className="whatsapp-icon" />
      </a>
    </>
  );
}

export default App;
