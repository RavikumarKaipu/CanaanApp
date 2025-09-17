import React from "react";
import "./index.css";
import { FaFacebookF, FaInstagram, FaCommentDots } from "react-icons/fa";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        {/* First Section */}
        <div className="footer-card">
          <img src="/assets/petwalk.png" alt="logo" className="logo" />
          <h3>Ourkids Pet Care</h3>
          <p>Yelahanka, Bangalore</p>
          <div className="social-icons">
            <FaFacebookF />
            <FaInstagram />
            <FaCommentDots />
          </div>
        </div>

        {/* Second Section */}
        <div className="footer-card">
          <img src="/assets/logo.webp" alt="logo" className="logo" />
          <h3>Canaan Pet Resort</h3>
          <p>Kannur, Bangalore</p>
          <div className="social-icons">
            <FaFacebookF />
            <FaInstagram />
            <FaCommentDots />
          </div>
        </div>

        {/* Third Section */}
        <div className="footer-card">
          <img src="/assets/pet Grooming.png" alt="logo" className="logo" />
          <h3>The SouthPaws Pet Resort</h3>
          <p>Sus Road, Pune</p>
          <div className="social-icons">
            <FaFacebookF />
            <FaInstagram />
            <FaCommentDots />
          </div>
        </div>
      </div>

      {/* Last Section */}
      <div className="footer-last-container">
        <p className="copy">© 2025 Ourkids Pet Care. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
