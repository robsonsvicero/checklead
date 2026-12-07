import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

interface HeaderProps { totalAlertas?: number; }

const navItems = [
  { to: '/', label: 'Radar', end: true, icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { to: '/leads', label: 'Leads', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
  { to: '/funil', label: 'Funil', icon: 'M3 4h18M6 8h12M9 12h6m-4 4h2m-5 4h8' },
  { to: '/perdas', label: 'Perdas', icon: 'M3 3v18h18M7 14l4-4 4 4 6-7' },
  { to: '/configuracoes', label: 'Ajustes', icon: 'M12 8a4 4 0 100 8 4 4 0 000-8zm8 4a8 8 0 01-.12 1.4l2.02 1.58-2 3.46-2.4-.97a8 8 0 01-2.42 1.4L14.7 21h-4l-.38-2.13a8 8 0 01-2.42-1.4l-2.4.97-2-3.46 2.02-1.58a8 8 0 010-2.8L3.5 9.02l2-3.46 2.4.97a8 8 0 012.42-1.4L10.7 3h4l.38 2.13a8 8 0 012.42 1.4l2.4-.97 2 3.46-2.02 1.58c.08.46.12.92.12 1.4z' },
];

export const Header: React.FC<HeaderProps> = ({ totalAlertas = 0 }) => {
  const { authenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);
  const handleLogout = async () => {
    if (confirm('Deseja realmente sair do CheckLEAD?')) {
      await logout();
      navigate('/login');
    }
  };
  if (!authenticated) return null;

  return <>
    <header className="mobile-app-header">
      <button className="sidebar-toggle" type="button" aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuAberto} onClick={() => setMenuAberto(!menuAberto)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d={menuAberto ? 'M6 6l12 12M18 6L6 18' : 'M4 6h16M4 12h16M4 18h16'} strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <Link to="/" className="mobile-brand">CheckLEAD</Link>
      {totalAlertas > 0 && <span className="mobile-alert-badge" title={`${totalAlertas} alertas ativos`}>{totalAlertas}</span>}
    </header>
    {menuAberto && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setMenuAberto(false)} />}
    <aside className={`app-sidebar ${menuAberto ? 'is-open' : ''}`}>
      <Link to="/" className="sidebar-brand" aria-label="CheckLEAD início" onClick={() => setMenuAberto(false)}>
        <span className="brand-mark"><span className="pulse-ring" /><img src="/favicon.svg" alt="" /></span>
        <span><span className="brand-title">CheckLEAD</span><span className="brand-subtitle">Detector de Vazamento</span></span>
      </Link>
      {totalAlertas > 0 && <div className="sidebar-alert"><span className="sidebar-alert-dot" />{totalAlertas} {totalAlertas === 1 ? 'lead vazando' : 'leads vazando'}</div>}
      <div className="sidebar-section-label">Menu principal</div>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        {navItems.map(({ to, label, end, icon }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`} onClick={() => setMenuAberto(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d={icon} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{label}</span>
          {label === 'Radar' && totalAlertas > 0 && <span className="sidebar-nav-count">{totalAlertas}</span>}
        </NavLink>)}
      </nav>
      <div className="sidebar-footer">
        <button onClick={handleLogout} className="sidebar-logout"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M10 17l5-5-5-5m5 5H3m9-9h5a2 2 0 012 2v14a2 2 0 01-2 2h-5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg><span>Sair da conta</span></button>
        <div className="sidebar-version">CheckLEAD <span>•</span> Gestão de leads</div>
      </div>
    </aside>
  </>;
};
