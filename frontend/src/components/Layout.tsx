import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import '../styles/layout.css';

export const Layout = () => {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
