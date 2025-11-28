import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Users,
  Hash,
  ChevronRight,
} from 'lucide-react';
import '../styles/sidebar.css';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'EVIDENCIJA',
    items: [
      { label: 'Pregled', href: '/', icon: LayoutDashboard },
      { label: 'Blokovi', href: '/blocks', icon: FileText },
      { label: 'Agenti', href: '/agents', icon: Users },
      { label: 'Internet Kodovi', href: '/internet-codes', icon: Hash },
    ],
  },
];

export const Sidebar = () => {
  const location = useLocation();

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === href;
    }
    return location.pathname.startsWith(href);
  };

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        to={item.href}
        className={`nav-item ${active ? 'nav-item-active' : ''}`}
      >
        <div className="nav-item-content">
          <Icon className="nav-item-icon" />
          <span className="nav-item-label">{item.label}</span>
        </div>
        {active && <ChevronRight className="nav-item-arrow" />}
      </Link>
    );
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-logo">Kupon</h1>
        <p className="sidebar-subtitle">Evidencija Blokova</p>
      </div>

      <nav className="sidebar-nav">
        {navSections.map((section) => (
          <div key={section.title} className="nav-section">
            <div className="nav-section-title">{section.title}</div>
            <div className="nav-items">
              {section.items.map((item) => renderNavItem(item))}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-card">
          <div className="sidebar-footer-icon">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="sidebar-footer-title">Brza statistika</p>
            <p className="sidebar-footer-desc">Praćenje u realnom vremenu</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
