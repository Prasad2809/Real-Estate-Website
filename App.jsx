import { createContext, useContext, useEffect, useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from './api';
import { Home, PropertyPage, Login, Register, Favorites, Dashboard, Admin } from './pages.jsx';

const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api('/auth/me').then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);

  const login = data => { localStorage.setItem('token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); nav('/'); };

  if (!ready) return <p className="center">Loading…</p>;

  return (
    <AuthCtx.Provider value={{ user, setUser, login, logout }}>
      <header className="nav">
        <Link to="/" className="logo">HomeFinder</Link>
        <nav>
          <Link to="/">Browse</Link>
          {user && <Link to="/favorites">Favorites</Link>}
          {user && <Link to="/dashboard">My listings</Link>}
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user
            ? <button className="link" onClick={logout}>Log out ({user.name.split(' ')[0]})</button>
            : <><Link to="/login">Log in</Link><Link to="/register" className="btn small">Sign up</Link></>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/property/:id" element={<PropertyPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/favorites" element={user ? <Favorites /> : <Navigate to="/login" />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </AuthCtx.Provider>
  );
}
