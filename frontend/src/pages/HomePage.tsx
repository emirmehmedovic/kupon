import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, Hash, TrendingUp } from 'lucide-react';
import { getAgents } from '../api/agents';
import { getBlocks } from '../api/blocks';
import { getInternetCodeRanges } from '../api/internet-codes';
import '../styles/home.css';

export const HomePage = () => {
  const [stats, setStats] = useState({
    agents: 0,
    blocks: 0,
    totalSlips: 0,
    checkedSlips: 0,
    internetRanges: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [agentsData, blocksData, rangesData] = await Promise.all([
        getAgents(),
        getBlocks(),
        getInternetCodeRanges(),
      ]);

      const totalSlips = blocksData.blocks.reduce((sum: number, block: any) => sum + (Number(block.total_slips) || 0), 0);
      const checkedSlips = blocksData.blocks.reduce((sum: number, block: any) => sum + (Number(block.checked_slips_count) || 0), 0);

      setStats({
        agents: agentsData.agents.length,
        blocks: blocksData.blocks.length,
        totalSlips,
        checkedSlips,
        internetRanges: rangesData.ranges.length,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <span>Učitavam statistiku...</span>
        </div>
      </div>
    );
  }

  const completionRate = stats.totalSlips > 0
    ? Math.round((stats.checkedSlips / stats.totalSlips) * 100)
    : 0;

  const todayLabel = new Date().toLocaleDateString('sr-RS', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="home-page">
      <div className="container">
        <div className="dashboard-grid">
          {/* Hero Card */}
          <div className="hero-card card-dark">
            <div className="hero-content">
              <div className="hero-header">
                <div>
                  <p className="hero-subtitle">Evidencija Blokova</p>
                  <h1 className="hero-title">{stats.totalSlips.toLocaleString('sr-RS')}</h1>
                  <p className="hero-label">Ukupno Priznanica</p>
                </div>
                <div className="hero-icon">
                  <FileText className="w-8 h-8" />
                </div>
              </div>

              <div className="hero-stats-grid">
                <div className="hero-stat">
                  <p className="hero-stat-label">Blokova</p>
                  <p className="hero-stat-value text-primary-200">{stats.blocks}</p>
                </div>
                <div className="hero-stat">
                  <p className="hero-stat-label">Provjereno</p>
                  <p className="hero-stat-value text-blue-200">{completionRate}%</p>
                </div>
                <div className="hero-stat">
                  <p className="hero-stat-label">Agenata</p>
                  <p className="hero-stat-value text-amber-200">{stats.agents}</p>
                </div>
              </div>
            </div>

            <div className="hero-footer">
              <p className="text-xs text-dark-300 mb-3">{todayLabel}</p>
              <div className="flex items-center gap-3">
                <div className="hero-badge">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-dark-200 font-semibold">Praćenje u realnom vremenu</p>
                  <p className="text-xs text-dark-300">Automatski osvježeno</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="stat-cards-grid">
            <Link to="/agents" className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon bg-primary-100">
                  <Users className="w-6 h-6 text-primary-600" />
                </div>
                <span className="stat-badge">Aktivno</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.agents}</h3>
                <p className="stat-label">Agenata</p>
                <p className="stat-desc">Upravljaj agentima i njihovim zaduženjima</p>
              </div>
            </Link>

            <Link to="/blocks" className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon bg-blue-100">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <span className="stat-badge">{stats.blocks}</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.checkedSlips} / {stats.totalSlips}</h3>
                <p className="stat-label">Provjereno Priznanica</p>
                <p className="stat-desc">Prati status svih blokova i priznanica</p>
              </div>
            </Link>

            <Link to="/internet-codes" className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon bg-amber-100">
                  <Hash className="w-6 h-6 text-amber-600" />
                </div>
                <span className="stat-badge">Aktivan</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.internetRanges}</h3>
                <p className="stat-label">Internet Kod Range-ova</p>
                <p className="stat-desc">Generiši i upravlaj internet kodovima</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2 className="section-title">Brzi Pristup</h2>
          <div className="action-cards-grid">
            <Link to="/agents" className="action-card">
              <div className="action-icon">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="action-title">Agenti</h3>
                <p className="action-desc">Dodaj i upravljaj agentima</p>
              </div>
            </Link>

            <Link to="/blocks" className="action-card">
              <div className="action-icon">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="action-title">Blokovi</h3>
                <p className="action-desc">Kreiraj nove blokove priznanica</p>
              </div>
            </Link>

            <Link to="/internet-codes" className="action-card">
              <div className="action-icon">
                <Hash className="w-6 h-6" />
              </div>
              <div>
                <h3 className="action-title">Internet Kodovi</h3>
                <p className="action-desc">Generiši range kodova</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
