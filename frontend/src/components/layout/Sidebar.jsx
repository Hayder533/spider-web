import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/events', label: 'Events' },
    { to: '/calendar', label: 'Calendar' },
    { to: '/sources', label: 'Sources' },
    { to: '/tasks', label: 'Tasks' },
  ];

  return (
    <nav className="sidebar">
      <div className="sidebar__logo">MyApp</div>
      <ul className="sidebar__list">
        {links.map((link) => (
          <li key={link.to} className="sidebar__item">
            <NavLink
              to={link.to}
              className={({ isActive }) =>
                isActive ? 'sidebar__link active' : 'sidebar__link'
              }
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Sidebar;
