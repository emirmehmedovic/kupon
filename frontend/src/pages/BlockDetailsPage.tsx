import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Calendar, User, Filter, Search, Hash, Trash2 } from 'lucide-react';
import { getBlockById, deleteBlock } from '../api/blocks';
import { updateSlip } from '../api/slips';
import type { Block, Slip, UpdateSlipData } from '../types';
import '../styles/block-details.css';

export const BlockDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [block, setBlock] = useState<Block | null>(null);
  const [slips, setSlips] = useState<Slip[]>([]);
  const [filteredSlips, setFilteredSlips] = useState<Slip[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLast3, setSearchLast3] = useState<string>('');
  const [searchFull, setSearchFull] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [amountInputs, setAmountInputs] = useState<Record<number, string>>({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBlockDetails(Number(id));
    }
  }, [id]);

  useEffect(() => {
    applyFilters();
  }, [slips, searchLast3, searchFull, dateFrom, dateTo]);

  useEffect(() => {
    setAmountInputs(prev => {
      const next = { ...prev };
      slips.forEach(slip => {
        // Only set an initial value if we don't already have local input for this slip
        if (next[slip.id] === undefined) {
          next[slip.id] = slip.amount !== undefined && slip.amount !== null
            ? slip.amount.toString()
            : '';
        }
      });
      return next;
    });
  }, [slips]);

  const fetchBlockDetails = async (blockId: number) => {
    try {
      setLoading(true);
      const data = await getBlockById(blockId);
      setBlock(data.block);
      setSlips(data.slips);
    } catch (error) {
      console.error('Error fetching block details:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...slips];

    // Filter by last 3 digits
    if (searchLast3.trim()) {
      filtered = filtered.filter(slip => {
        const last3 = String(slip.serial_number).slice(-3);
        return last3.includes(searchLast3);
      });
    }

    // Filter by full serial number
    if (searchFull.trim()) {
      filtered = filtered.filter(slip => {
        return String(slip.serial_number).includes(searchFull);
      });
    }

    // Filter by transaction date range
    if (dateFrom || dateTo) {
      filtered = filtered.filter(slip => {
        if (!slip.transaction_date) return false;

        const transactionDate = slip.transaction_date.split('T')[0];

        if (dateFrom && transactionDate < dateFrom) return false;
        if (dateTo && transactionDate > dateTo) return false;

        return true;
      });
    }

    setFilteredSlips(filtered);
  };

  const handleUpdateSlip = async (slipId: number, updates: UpdateSlipData) => {
    try {
      const result = await updateSlip(slipId, updates);
      setSlips(slips.map(s => s.id === slipId ? result.slip : s));
    } catch (error) {
      console.error('Error updating slip:', error);
    }
  };

  const isSlipComplete = (slip: Slip): boolean => {
    // Written off slips are considered complete
    if (slip.written_off) {
      return true;
    }
    // Otherwise, check normal completion criteria
    return slip.has_yellow && slip.has_white && slip.has_pink &&
           slip.reservation_code_matches && slip.amount_matches;
  };

  const handleDeleteBlock = async () => {
    if (!id) return;

    try {
      setDeleting(true);
      await deleteBlock(Number(id));
      navigate('/blocks');
    } catch (error) {
      console.error('Error deleting block:', error);
      alert('Greška pri brisanju bloka');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <span>Učitavam blok...</span>
        </div>
      </div>
    );
  }

  if (!block) {
    return (
      <div className="empty-state card">
        <h3>Blok nije pronađen</h3>
      </div>
    );
  }

  const completedSlips = filteredSlips.filter(s => s.checked_at).length;
  const completionPercentage = filteredSlips.length > 0
    ? Math.round((completedSlips / filteredSlips.length) * 100)
    : 0;
  const totalCollected = slips.reduce((sum, slip) => {
    if (slip.amount !== null && slip.amount !== undefined) {
      const amountNumber = Number(slip.amount);
      return Number.isFinite(amountNumber) ? sum + amountNumber : sum;
    }
    return sum;
  }, 0);
  const formattedTotal = totalCollected.toLocaleString('sr-RS', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return (
    <div className="block-details-page">
      {/* Action Buttons */}
      <div className="action-buttons">
        <button
          className="button button-secondary back-button"
          onClick={() => navigate('/blocks')}
        >
          <ArrowLeft className="w-5 h-5" />
          Nazad na Blokove
        </button>
        <button
          className="button button-danger"
          onClick={() => setShowDeleteModal(true)}
        >
          <Trash2 className="w-5 h-5" />
          Obriši Blok
        </button>
      </div>

      {/* Block Header Card */}
      <div className="block-header-card card">
        <div className="block-header-top">
          <div className="block-header-icon">
            <FileText className="w-8 h-8" />
          </div>
          <div className="block-header-info">
            <h1 className="block-header-title">
              Blok {block.serial_start} - {block.serial_end}
            </h1>
            <p className="block-header-subtitle">
              Detaljan pregled svih priznanica u bloku
            </p>
          </div>
          <div className="block-header-summary">
            <div className="summary-label">Naplaćeno</div>
            <div className="summary-value">{formattedTotal} EUR</div>
          </div>
          <div className="block-header-badge">
            {completionPercentage === 100 ? (
              <span className="badge badge-success">Završeno</span>
            ) : completionPercentage > 0 ? (
              <span className="badge badge-warning">U toku</span>
            ) : (
              <span className="badge">Novo</span>
            )}
          </div>
        </div>

        <div className="block-info-grid">
          <div className="block-info-item">
            <User className="block-info-icon" />
            <div>
              <div className="block-info-label">Agent</div>
              <div className="block-info-value">{block.agent_name}</div>
            </div>
          </div>

          <div className="block-info-item">
            <Calendar className="block-info-icon" />
            <div>
              <div className="block-info-label">Datum Zaduženja</div>
              <div className="block-info-value">
                {new Date(block.assigned_at).toLocaleDateString('sr-RS')}
              </div>
            </div>
          </div>

          <div className="block-info-item">
            <FileText className="block-info-icon" />
            <div>
              <div className="block-info-label">Provjereno</div>
              <div className="block-info-value">
                {completedSlips} / {filteredSlips.length}
              </div>
            </div>
          </div>

          <div className="block-info-item">
            <Hash className="block-info-icon" />
            <div>
              <div className="block-info-label">Progres</div>
              <div className="block-info-value">{completionPercentage}%</div>
            </div>
          </div>
        </div>

        {block.notes && (
          <div className="block-notes-box">
            <div className="block-notes-label">Napomene</div>
            <div className="block-notes-text">{block.notes}</div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="block-progress-section">
          <div className="progress-header">
            <span className="progress-label">Ukupan Progres</span>
            <span className="progress-value">{completionPercentage}%</span>
          </div>
          <div className="progress-bar-large">
            <div
              className="progress-fill-large"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-card card">
        <div className="filters-header">
          <Filter className="w-5 h-5" />
          <h3>Pretraga Priznanica</h3>
        </div>
        <div className="filters-grid-slips">
          <div className="filter-item">
            <label className="filter-label">
              <Search className="w-4 h-4" />
              Zadnja 3 Broja
            </label>
            <input
              type="text"
              className="input"
              placeholder="Pretraži po zadnja 3 broja..."
              value={searchLast3}
              onChange={(e) => setSearchLast3(e.target.value)}
              maxLength={3}
            />
          </div>

          <div className="filter-item">
            <label className="filter-label">
              <Hash className="w-4 h-4" />
              Cijeli Serijski Broj
            </label>
            <input
              type="text"
              className="input"
              placeholder="Pretraži po cijelo broju..."
              value={searchFull}
              onChange={(e) => setSearchFull(e.target.value)}
            />
          </div>

          <div className="filter-item">
            <label className="filter-label">
              <Calendar className="w-4 h-4" />
              Datum Transakcije Od
            </label>
            <input
              type="date"
              className="input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div className="filter-item">
            <label className="filter-label">
              <Calendar className="w-4 h-4" />
              Datum Transakcije Do
            </label>
            <input
              type="date"
              className="input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Slips Grid */}
      <div className="slips-section card">
        <h3 className="slips-title">
          Priznanice ({filteredSlips.length})
        </h3>
        {filteredSlips.length === 0 ? (
          <div className="empty-slips">
            <FileText className="empty-icon" />
            <p>Nema pronađenih priznanica sa ovim filterima</p>
          </div>
        ) : (
          <div className="slips-grid">
            {filteredSlips.map((slip) => (
              <div
                key={slip.id}
                className={`slip-card ${isSlipComplete(slip) ? 'slip-complete' : ''} ${slip.written_off ? 'slip-written-off' : ''}`}
              >
                <div className="slip-header">
                  <div className="slip-serial">#{slip.serial_number}</div>
                  {isSlipComplete(slip) && (
                    <span className="slip-check-badge badge badge-success">✓</span>
                  )}
                </div>

                <div className="slip-section">
                  <div className="slip-label">Primjerci</div>
                  <div className="checkbox-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={slip.has_yellow}
                        onChange={(e) => handleUpdateSlip(slip.id, { has_yellow: e.target.checked })}
                      />
                      Žuti
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={slip.has_white}
                        onChange={(e) => handleUpdateSlip(slip.id, { has_white: e.target.checked })}
                      />
                      Bijeli
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={slip.has_pink}
                        onChange={(e) => handleUpdateSlip(slip.id, { has_pink: e.target.checked })}
                      />
                      Roze
                    </label>
                  </div>
                </div>

                <div className="slip-section">
                  <label className="slip-label">
                    Rezervacioni Kod
                    <input
                      type="text"
                      className="input slip-input"
                      value={slip.reservation_code || ''}
                      onChange={(e) => handleUpdateSlip(slip.id, { reservation_code: e.target.value })}
                      placeholder="Unesite kod"
                    />
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={slip.reservation_code_matches}
                      onChange={(e) => handleUpdateSlip(slip.id, { reservation_code_matches: e.target.checked })}
                    />
                    Kod se poklapa
                  </label>
                </div>

                <div className="slip-section">
                  <label className="slip-label">
                    Iznos
                    <input
                      type="text"
                      inputMode="decimal"
                      className="input slip-input"
                      value={amountInputs[slip.id] ?? (slip.amount !== null && slip.amount !== undefined ? slip.amount.toString() : '')}
                      onChange={(e) => {
                        const raw = e.target.value.replace(',', '.');
                        // Allow only digits and a single decimal separator in the input field
                        if (!/^\d*\.?\d*$/.test(raw)) return;

                        setAmountInputs(prev => ({ ...prev, [slip.id]: raw }));

                        if (raw === '') {
                          handleUpdateSlip(slip.id, { amount: null });
                          return;
                        }

                        // Only persist when we have a full number (no trailing decimal point)
                        if (/^\d+(\.\d+)?$/.test(raw)) {
                          handleUpdateSlip(slip.id, { amount: Number(raw) });
                        }
                      }}
                      placeholder="Unesite iznos (npr. 47.5)"
                    />
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={slip.amount_matches}
                      onChange={(e) => handleUpdateSlip(slip.id, { amount_matches: e.target.checked })}
                    />
                    Iznos se poklapa
                  </label>
                </div>

                <div className="slip-section">
                  <label className="slip-label">
                    Datum transakcije
                    <input
                      type="date"
                      className="input slip-input"
                      value={slip.transaction_date ? slip.transaction_date.split('T')[0] : ''}
                      onChange={(e) => handleUpdateSlip(slip.id, { transaction_date: e.target.value })}
                    />
                  </label>
                </div>

                <div className="slip-section slip-written-off-section">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={slip.written_off || false}
                      onChange={(e) => handleUpdateSlip(slip.id, { written_off: e.target.checked })}
                    />
                    Otpisano (oštećenje/drugi razlog)
                  </label>
                  {slip.written_off && (
                    <label className="slip-label">
                      Razlog otpisa
                      <input
                        type="text"
                        className="input slip-input"
                        value={slip.written_off_reason || ''}
                        onChange={(e) => handleUpdateSlip(slip.id, { written_off_reason: e.target.value })}
                        placeholder="Unesite razlog otpisa"
                      />
                    </label>
                  )}
                </div>

                {slip.checked_at && (
                  <div className="slip-footer">
                    Provjereno: {new Date(slip.checked_at).toLocaleString('sr-RS')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 'var(--spacing-lg)', color: 'var(--color-error)' }}>
              Obriši Blok
            </h2>
            <p style={{ marginBottom: 'var(--spacing-xl)', fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Da li ste sigurni da želite obrisati ovaj blok?
              <br />
              <strong>Svih {filteredSlips.length} priznanica će biti obrisano.</strong>
              <br />
              Ova akcija se ne može poništiti.
            </p>
            <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Otkaži
              </button>
              <button
                type="button"
                className="button button-danger"
                onClick={handleDeleteBlock}
                disabled={deleting}
              >
                {deleting ? 'Brisanje...' : 'Obriši'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
