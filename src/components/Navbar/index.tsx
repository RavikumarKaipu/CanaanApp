import React, { useState, useRef, useEffect } from "react";
import { UserCircleIcon } from "@heroicons/react/24/solid";
import { HeartIcon, ShoppingBagIcon } from "@heroicons/react/24/outline";
import { Link, useNavigate } from "react-router-dom";

export interface NavbarProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  onShowProfile?: () => void;
  onShowLogin?: () => void;
  onShowSignup?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  isLoggedIn,
  onLogout,
  onShowProfile,
  onShowLogin,
  onShowSignup,
}) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const navItems = [
    { key: "dogs", label: "Dogs", options: ["Dog Food", "Dog Toys", "Dog Accessories"] },
    { key: "cats", label: "Cats", options: ["Cat Food", "Cat Toys", "Cat Litter"] },
    { key: "huft", label: "HUFT Hub", options: ["Blog", "Pet Care Tips", "Stories"] },
    { key: "pharmacy", label: "Pharmacy", options: ["Medicines", "Supplements", "Health Products"] },
  ];

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="font-sans text-sm shadow-md ">
      {/* Top Navbar */}
      <div className="flex justify-between items-center px-6 py-3 bg-white h-24">
        <div className="flex items-center gap-5">
          <img src="/assets/logo.webp" alt="logo" className="h-20 w-20 rounded-full cursor-pointer" onClick={() => navigate("/")} />
          <div className="relative">
            <input
              type="text"
              placeholder="Search for Services"
              className="pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-100"
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Wishlist */}
          <span className="flex items-center gap-1 text-gray-800 cursor-pointer hover:text-blue-600">
            <HeartIcon className="w-5 h-5" /> Wishlist
          </span>

          {/* Cart */}
          <span className="flex items-center gap-1 text-gray-800 cursor-pointer hover:text-blue-600">
            <ShoppingBagIcon className="w-5 h-5" /> Cart
          </span>

          {/* Profile/Login Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              style={{ backgroundColor: "var(--blue)" }}
              className="flex items-center gap-2 text-white px-4 py-2 rounded-full font-semibold"
              onClick={() => setShowProfileMenu(prev => !prev)}
            >
              <UserCircleIcon className="w-6 h-6" /> {isLoggedIn ? "Account" : "Login/Sign Up"}
            </button>

            {showProfileMenu && (
              <ul className="absolute right-0 top-full mt-1 bg-white border border-gray-300 rounded-lg shadow-md min-w-[150px] z-50">
                {isLoggedIn ? (
                  <>
                    <li
                      className="px-4 py-2 cursor-pointer hover:bg-blue-200 hover:text-blue-700"
                      onClick={() => onShowProfile && onShowProfile()}
                    >
                      <Link to='/profile'>Profile</Link>
                    </li>
                    <li className="px-4 py-2 cursor-pointer hover:bg-blue-200 hover:text-blue-700">
                      Settings
                    </li>
                    <li
                      className="px-4 py-2 cursor-pointer text-red-600 font-bold hover:bg-red-100"
                      onClick={onLogout}
                    >
                      Logout
                    </li>
                  </>
                ) : (
                  <>
                    <li
                      className="px-4 py-2 cursor-pointer hover:bg-blue-200 hover:text-blue-700"
                      onClick={() => onShowLogin && onShowLogin()}
                    >
                      <Link to="/login">Login</Link>
                    </li>
                    <li
                      className="px-4 py-2 cursor-pointer hover:bg-blue-200 hover:text-blue-700"
                      onClick={() => onShowSignup && onShowSignup()}
                    >
                      <Link to="/signup">Signup</Link>
                    </li>
                  </>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navbar */}
      <div style={{ backgroundColor: "var(--blue)" }} className="flex items-center px-8 py-2">
        <div className="flex items-center gap-6">
          {navItems.map(item => (
            <div
              key={item.key}
              className="relative"
              onMouseEnter={() => setActiveDropdown(item.key)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                className="flex items-center gap-1 text-white font-medium"
                onClick={() => setActiveDropdown(prev => (prev === item.key ? null : item.key))}
              >
                {item.label}{" "}
                <span
                  className={`text-xs transition-transform duration-200 ${
                    activeDropdown === item.key ? "rotate-180 text-blue-300" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              {activeDropdown === item.key && (
                <ul className="absolute top-full left-0 bg-white text-gray-700 rounded-lg shadow-lg min-w-[160px] mt-1 z-50">
                  {item.options.map(option => (
                    <li
                      key={option}
                      className="px-4 py-2 hover:bg-blue-200 hover:text-blue-700 cursor-pointer"
                    >
                      {option}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
