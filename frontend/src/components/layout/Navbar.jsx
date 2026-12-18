import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Compass,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    showToast('Logged out successfully', 'info');
    navigate('/login');
  };

  return (
    <header className="navbar no-print">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <Ticket size={18} />
          </span>
          <span>EventMng</span>
        </Link>

        <nav className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            <Compass size={16} /> Explore
          </NavLink>
          <NavLink
            to="/calendar"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            <Calendar size={16} /> Calendar
          </NavLink>

          {user && user.role === 'attendee' && (
            <>
              <NavLink
                to="/bookings"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Ticket size={16} /> My Bookings
              </NavLink>
              <NavLink
                to="/wishlist"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Heart size={16} /> Wishlist
              </NavLink>
            </>
          )}

          {user && user.role === 'organizer' && (
            <NavLink
              to="/organizer"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard size={16} /> Organizer Hub
            </NavLink>
          )}

          {user && user.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard size={16} /> Admin Console
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              {/* Notifications Dropdown */}
              <div className="dropdown" ref={notifRef}>
                <button
                  className="icon-btn"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
                </button>

                {notifOpen && (
                  <div className="dropdown-menu" style={{ width: 320 }}>
                    <div
                      style={{
                        padding: '12px 14px',
                        borderBottom: '1px solid var(--color-border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'var(--color-surface-warm)',
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
                      {unreadCount > 0 && (
                        <button
                          className="text-coral"
                          style={{ fontSize: '0.78rem', fontWeight: 600 }}
                          onClick={markAllAsRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <p className="text-muted" style={{ padding: 16, fontSize: '0.85rem' }}>
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <button
                            key={n.id}
                            className="dropdown-item"
                            style={{
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              gap: 3,
                              background: n.read ? 'transparent' : 'var(--color-coral-tint)',
                              borderBottom: '1px solid var(--color-border)',
                            }}
                            onClick={() => markAsRead(n.id)}
                          >
                            <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>{n.title}</span>
                            <span className="text-muted" style={{ fontSize: '0.78rem', lineHeight: 1.35 }}>
                              {n.message}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                    <Link
                      to="/notifications"
                      className="dropdown-item"
                      style={{
                        justifyContent: 'center',
                        fontWeight: 600,
                        color: 'var(--color-coral-active)',
                      }}
                      onClick={() => setNotifOpen(false)}
                    >
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>

              {/* User Profile & Role Switcher */}
              <div className="dropdown" ref={profileRef}>
                <button
                  className="btn btn-sm"
                  style={{
                    background: 'var(--color-charcoal-light)',
                    color: '#FFFFFF',
                    border: '1px solid var(--color-charcoal-muted)',
                  }}
                  onClick={() => {
                    setProfileOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: 'var(--color-coral)',
                      color: '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.name.split(' ')[0]}
                  </span>
                  <span className="badge badge-coral" style={{ fontSize: '0.68rem', padding: '1px 7px' }}>
                    {user.role}
                  </span>
                </button>

                {profileOpen && (
                  <div className="dropdown-menu">
                    <div
                      style={{
                        padding: '12px 14px',
                        borderBottom: '1px solid var(--color-border)',
                        background: 'var(--color-surface-warm)',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{user.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {user.email}
                      </div>
                    </div>

                    <div>
                      <button className="dropdown-item text-danger" onClick={handleLogout}>
                        <LogOut size={15} /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-sm btn-ghost" style={{ color: '#FAF8F5' }}>
                Log In
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                Sign Up
              </Link>
            </div>
          )}

          <button
            className="icon-btn mobile-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
