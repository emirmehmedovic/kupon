import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus, Filter, Calendar, Search } from 'lucide-react';
import { getBlocks, createBlock } from '../api/blocks';
import { getAgents } from '../api/agents';
import type { Block, CreateBlockData, Agent } from '../types';
import '../styles/blocks.css';

export const BlocksPage = () => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [filteredBlocks, setFilteredBlocks] = useState<Block[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterAgentId, setFilterAgentId] = useState<string>('');
  const [searchLast3, setSearchLast3] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [formData, setFormData] = useState<CreateBlockData>({
    agent_id: 0,
    serial_start: 0,
    serial_end: 0,
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Set default filter to current month
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    setFilterDate(`${year}-${month}`);

    fetchData();
  }, [filterAgentId]);

  useEffect(() => {
    applyFilters();
  }, [blocks, searchLast3, filterDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [blocksData, agentsData] = await Promise.all([
        getBlocks(filterAgentId ? { agent_id: Number(filterAgentId) } : undefined),
        getAgents()
      ]);
      setBlocks(blocksData.blocks);
      setAgents(agentsData.agents);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...blocks];

    // Filter by serial number (supports both full number and last 3 digits)
    if (searchLast3.trim()) {
      const searchValue = searchLast3.trim();
      const searchNum = Number(searchValue);

      filtered = filtered.filter(block => {
        // Invalid input
        if (isNaN(searchNum)) return false;

        // If it's a full serial number (4+ digits), check if it's in the range
        if (searchValue.length >= 4) {
          return searchNum >= block.serial_start && searchNum <= block.serial_end;
        }

        // If it's 1-3 digits, check if any number in the range ends with these digits
        const searchLast3Num = searchNum;
        const startLast3 = block.serial_start % 1000;
        const endLast3 = block.serial_end % 1000;

        // Check if the searched last 3 digits fall within the range of last 3 digits
        if (startLast3 <= endLast3) {
          // Normal case: range doesn't wrap around (e.g., 101-150)
          return searchLast3Num >= startLast3 && searchLast3Num <= endLast3;
        } else {
          // Range wraps around 1000 (e.g., 998-002)
          return searchLast3Num >= startLast3 || searchLast3Num <= endLast3;
        }
      });
    }

    // Filter by date (supports both YYYY-MM-DD and YYYY-MM formats)
    if (filterDate) {
      filtered = filtered.filter(block => {
        const blockDate = new Date(block.assigned_at).toISOString().split('T')[0];
        // If filterDate is YYYY-MM format, match month; otherwise exact date
        if (filterDate.length === 7) {
          return blockDate.startsWith(filterDate);
        }
        return blockDate === filterDate;
      });
    }

    setFilteredBlocks(filtered);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await createBlock(formData);
      setShowModal(false);
      setFormData({ agent_id: 0, serial_start: 0, serial_end: 0, notes: '' });
      fetchData();
    } catch (error) {
      console.error('Error creating block:', error);
      alert('Greška pri kreiranju bloka. Provjerite da li se serijski brojevi preklapaju sa postojećim blokom.');
    } finally {
      setSubmitting(false);
    }
  };

  const getCompletionPercentage = (block: Block) => {
    const total = Number(block.total_slips) || 0;
    const checked = Number(block.checked_slips_count) || 0;
    return total > 0 ? Math.round((checked / total) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <span>Učitavam blokove...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="blocks-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Blokovi</h1>
          <p className="page-subtitle">Upravljanje blokovima i priznanicama</p>
        </div>
        <button className="button button-primary" onClick={() => setShowModal(true)}>
          <Plus className="w-5 h-5" />
          Novi Blok
        </button>
      </div>

      {/* Filters */}
      <div className="filters-card card">
        <div className="filters-header">
          <Filter className="w-5 h-5" />
          <h3>Filteri</h3>
        </div>
        <div className="filters-grid">
          <div className="filter-item">
            <label className="filter-label">Agent</label>
            <select
              className="input"
              value={filterAgentId}
              onChange={(e) => setFilterAgentId(e.target.value)}
            >
              <option value="">Svi Agenti</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label className="filter-label">
              <Search className="w-4 h-4" />
              Serijski Broj
            </label>
            <input
              type="text"
              className="input"
              placeholder="Cijeli broj ili zadnja 3 cifre..."
              value={searchLast3}
              onChange={(e) => setSearchLast3(e.target.value)}
            />
          </div>

          <div className="filter-item">
            <label className="filter-label">
              <Calendar className="w-4 h-4" />
              Mjesec
            </label>
            <input
              type="month"
              className="input"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-value">{filteredBlocks.length}</div>
          <div className="stat-label">Ukupno Blokova</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">
            {filteredBlocks.reduce((sum, b) => sum + (Number(b.total_slips) || 0), 0)}
          </div>
          <div className="stat-label">Ukupno Priznanica</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">
            {filteredBlocks.reduce((sum, b) => sum + (Number(b.checked_slips_count) || 0), 0)}
          </div>
          <div className="stat-label">Provjereno</div>
        </div>
      </div>

      {/* Blocks Grid */}
      {filteredBlocks.length === 0 ? (
        <div className="empty-state card">
          <FileText className="empty-icon" />
          <h3>Nema blokova</h3>
          <p>
            {searchLast3 || filterDate
              ? 'Pokušajte promijeniti filtere pretrage'
              : 'Kliknite na dugme "Novi Blok" da kreirate prvi blok'}
          </p>
        </div>
      ) : (
        <>
          <div className="blocks-list">
            {filteredBlocks.slice(0, visibleCount).map((block) => {
              const percentage = getCompletionPercentage(block);
              const totalSlips = Number(block.total_slips) || 0;
              const checkedSlips = Number(block.checked_slips_count) || 0;

              return (
                <div
                  key={block.id}
                  className="block-card card"
                  onClick={() => navigate(`/blocks/${block.id}`)}
                >
                  <div className="block-card-header">
                    <div className="block-icon">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="block-badge">
                      {percentage === 100 ? (
                        <span className="badge badge-success">Završeno</span>
                      ) : percentage > 0 ? (
                        <span className="badge badge-warning">U toku</span>
                      ) : (
                        <span className="badge">Novo</span>
                      )}
                    </div>
                  </div>

                  <div className="block-card-body">
                    <div className="block-serial">
                      {block.serial_start} - {block.serial_end}
                    </div>
                    <div className="block-agent">{block.agent_name}</div>

                    <div className="block-progress">
                      <div className="progress-header">
                        <span className="progress-text">
                          {checkedSlips} / {totalSlips}
                        </span>
                        <span className="progress-percent">{percentage}%</span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="block-card-footer">
                    <div className="block-date">
                      <Calendar className="w-4 h-4" />
                      {new Date(block.assigned_at).toLocaleDateString('sr-RS')}
                    </div>
                    {block.notes && (
                      <div className="block-notes">{block.notes}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {visibleCount < filteredBlocks.length && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--spacing-xl)' }}>
              <button
                className="button button-secondary"
                onClick={() => setVisibleCount(prev => prev + 20)}
              >
                Učitaj još ({filteredBlocks.length - visibleCount} preostalo)
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 'var(--spacing-lg)' }}>Kreiraj Novi Blok</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Agent *</label>
                <select
                  className="input"
                  value={formData.agent_id}
                  onChange={(e) => setFormData({ ...formData, agent_id: Number(e.target.value) })}
                  required
                >
                  <option value="0">Izaberi agenta</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Početni Serijski Broj *</label>
                <input
                  type="number"
                  className="input"
                  value={formData.serial_start || ''}
                  onChange={(e) => setFormData({ ...formData, serial_start: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Krajnji Serijski Broj *</label>
                <input
                  type="number"
                  className="input"
                  value={formData.serial_end || ''}
                  onChange={(e) => setFormData({ ...formData, serial_end: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Napomene</label>
                <textarea
                  className="input"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Otkaži
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Kreiranje...' : 'Kreiraj'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
