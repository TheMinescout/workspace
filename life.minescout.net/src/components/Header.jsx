import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { useAdmin } from "../hooks/useAdmin";
import { useUser } from "../hooks/useUser";
import { NAV } from "../lib/nav";

export default function Header({ cols, setCols }) {
  const { theme, toggle } = useTheme();
  const { isAdmin, logout: adminLogout } = useAdmin();
  const { user, logout: userLogout } = useUser();
  const { pathname } = useLocation();
  // Remember where the menu was opened. If the route changes for any reason
  // (logo, sign-in, browser back), the menu closes without an effect.
  const [menu, setMenu] = useState({ open: false, path: pathname });
  const menuOpen = menu.open && menu.path === pathname;
  const navRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    const closeAndFocus = () => {
      setMenu(m => ({ ...m, open: false }));
      toggleRef.current?.focus();
    };
    const onKey = (e) => { if (e.key === "Escape") closeAndFocus(); };
    const desktop = window.matchMedia("(min-width: 861px)");
    const onDesktop = (e) => { if (e.matches) setMenu(m => ({ ...m, open: false })); };

    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    document.body.style.overflow = "hidden";
    navRef.current?.querySelector("a")?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="site-header">
        <div className="header-brand">
          <Link to="/" className="header-logo">Life of a Smart Kid</Link>
          <span className="header-tag">minescout.net</span>
        </div>
        <div className="header-actions">
          {setCols && (
            <div className="col-btns">
              {[3,2,1].map(n => (
                <button key={n} className={`col-btn${cols===n?" active":""}`} onClick={()=>setCols(n)} title={`${n} col`}>
                  {n === 3 ? "⊞" : n === 2 ? "⊟" : "▬"}
                </button>
              ))}
            </div>
          )}
          <button className="icon-btn" onClick={toggle} title="Toggle theme" aria-label="Toggle theme">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          {isAdmin ? (
            <>
              <div className="user-chip">
                <div className="user-avatar">A</div>
                <span>Admin</span>
              </div>
              <button className="ghost-btn" onClick={adminLogout}>Sign out</button>
            </>
          ) : user ? (
            <>
              <Link
                to="/login"
                className="user-chip"
                title={`${user.username} — edit profile`}
                aria-label={`Edit profile for ${user.displayName || user.username}`}
                style={{textDecoration:"none"}}
              >
                <div className="user-avatar">{(user.displayName || user.username || "?").charAt(0).toUpperCase()}</div>
                <span>{user.displayName || user.username}</span>
                <span className="user-chip-edit" aria-hidden="true">✏️</span>
              </Link>
              <button className="ghost-btn" onClick={userLogout}>Sign out</button>
            </>
          ) : (
            <Link to="/login" className="signin-btn">Sign in</Link>
          )}
          <button
            type="button"
            ref={toggleRef}
            className="nav-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenu(m => menuOpen ? { ...m, open: false } : { open: true, path: pathname })}
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </header>

      {menuOpen && (
        <>
          <div
            className="mobile-nav-backdrop"
            aria-hidden="true"
            onClick={() => { setMenu(m => ({ ...m, open: false })); toggleRef.current?.focus(); }}
          />
          <nav id="mobile-nav" ref={navRef} className="mobile-nav" aria-label="Mobile">
            <div className="mobile-nav-head">Browse</div>
            {NAV.map(n => (
              <Link
                key={n.href}
                to={n.href}
                className={`mobile-nav-link${pathname === n.href ? " active" : ""}`}
                aria-current={pathname === n.href ? "page" : undefined}
                onClick={() => setMenu(m => ({ ...m, open: false }))}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </>
  );
}
