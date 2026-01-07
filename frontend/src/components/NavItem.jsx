import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NavItem = ({
  to,
  iconSrc,
  label,
  iconSize = 20
}) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link
      to={to}
      className={`
        list-group-item list-group-item-action mb-3 p-3 
        ${isActive ? "text-white" : "text-secondary"}
      `}
      style={{
        transition: "all 0.3s ease",
        border: "none",
        backgroundColor: isActive ? "#318ca3" : "transparent"
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = "#318ca3";
          e.currentTarget.classList.add("text-white");
          // Change icon color to white on hover
          const icon = e.currentTarget.querySelector('img');
          if (icon) {
            icon.style.filter = "brightness(0) invert(1)";
          }
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.classList.remove("text-white");
          // Reset icon color to grey on mouse leave
          const icon = e.currentTarget.querySelector('img');
          if (icon) {
            icon.style.filter = "opacity(0.6) brightness(0.5)";
          }
        }
      }}
    >
      <div className="d-flex w-100 justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <span className="me-2">
            <img
              src={iconSrc}
              alt={label}
              className="img-fluid"
              style={{
                width: `${iconSize}px`,
                height: `${iconSize}px`,
                filter: isActive 
                  ? "brightness(0) invert(1)" // White when active
                  : "opacity(0.6) brightness(0.5)", // Grey when inactive
                transition: "filter 0.3s ease"
              }}
            />
          </span>
          <span style={{ transition: "color 0.3s ease" }}>{label}</span>
        </div>
      </div>
    </Link>
  );
};

export default NavItem;