import React, { useState } from "react";
import "./index.css";

const Navbar = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);

  return (
    <nav className="custom-navbar">
      {/* Top Bar */}
      <div className="navbar-top">
        <div className="navbar-left">
          <img src="/assets/logo.webp" className="logo" alt="logo" />
          <div className="search-bar">
            <i className="bi bi-search"></i>
            <input type="text" placeholder="Search for Services" />
          </div>
        </div>

        <div className="navbar-right">
          <span className="nav-action">
            <i className="bi bi-heart"></i> Wishlist
          </span>
          <span className="nav-action">
            <i className="bi bi-bag"></i> Cart
          </span>
          <button className="login-btn">
            <i className="bi bi-person-circle"></i> Login/Sign Up
          </button>
        </div>
      </div>

      {/* Bottom Bar (Sticky) */}
      <div className="navbar-bottom">
        <div className="nav-links">
          {/* Dogs */}
          <div
            className="nav-item"
            onMouseEnter={() => setActiveDropdown("dogs")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <span>Dogs</span>
            <span className={`arrow ${activeDropdown === "dogs" ? "rotate" : ""}`}>▼</span>
            {activeDropdown === "dogs" && (
              <ul className="custom-dropdown">
                <li>Dog Food</li>
                <li>Dog Toys</li>
                <li>Dog Accessories</li>
              </ul>
            )}
          </div>

          {/* Cats */}
          <div
            className="nav-item"
            onMouseEnter={() => setActiveDropdown("cats")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <span>Cats</span>
            <span className={`arrow ${activeDropdown === "cats" ? "rotate" : ""}`}>▼</span>
            {activeDropdown === "cats" && (
              <ul className="custom-dropdown">
                <li>Cat Food</li>
                <li>Cat Toys</li>
                <li>Cat Litter</li>
              </ul>
            )}
          </div>

          {/* HUFT Hub */}
          <div
            className="nav-item"
            onMouseEnter={() => setActiveDropdown("huft")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <span>HUFT Hub</span>
            <span className={`arrow ${activeDropdown === "huft" ? "rotate" : ""}`}>▼</span>
            {activeDropdown === "huft" && (
              <ul className="custom-dropdown">
                <li>Blog</li>
                <li>Pet Care Tips</li>
                <li>Stories</li>
              </ul>
            )}
          </div>

          {/* Pharmacy */}
          <div
            className="nav-item"
            onMouseEnter={() => setActiveDropdown("pharmacy")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <span>Pharmacy</span>
            <span className={`arrow ${activeDropdown === "pharmacy" ? "rotate" : ""}`}>▼</span>
            {activeDropdown === "pharmacy" && (
              <ul className="custom-dropdown">
                <li>Medicines</li>
                <li>Supplements</li>
                <li>Health Products</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
