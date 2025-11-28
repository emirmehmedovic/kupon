import { useState, useEffect } from 'react';
import { getInternetCodeRanges, createInternetCodeRange, getInternetCodes, markInternetCodeAsUsed } from '../api/internet-codes';
import type { InternetCodeRange, InternetCode, CreateInternetCodeRangeData } from '../types';

export const InternetCodesPage = () => {
  const [ranges, setRanges] = useState<InternetCodeRange[]>([]);
  const [codes, setCodes] = useState<InternetCode[]>([]);
  const [selectedRange, setSelectedRange] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<CreateInternetCodeRangeData>({
    start_code: 0,
    end_code: 0
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRanges();
  }, []);

  useEffect(() => {
    if (selectedRange) {
      fetchCodes(selectedRange);
    }
  }, [selectedRange]);

  const fetchRanges = async () => {
    try {
      setLoading(true);
      const data = await getInternetCodeRanges();
      setRanges(data.ranges);
    } catch (error) {
      console.error('Error fetching ranges:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCodes = async (rangeId: number) => {
    try {
      const data = await getInternetCodes({ range_id: rangeId });
      setCodes(data.codes);
    } catch (error) {
      console.error('Error fetching codes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await createInternetCodeRange(formData);
      setShowModal(false);
      setFormData({ start_code: 0, end_code: 0 });
      fetchRanges();
    } catch (error) {
      console.error('Error creating range:', error);
      alert('Greška pri kreiranju range-a');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsUsed = async (codeId: number) => {
    try {
      await markInternetCodeAsUsed(codeId);
      if (selectedRange) {
        fetchCodes(selectedRange);
      }
      fetchRanges();
    } catch (error) {
      console.error('Error marking code as used:', error);
    }
  };

  if (loading) {
    return <div className="loading">Učitavanje internet kodova...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)' }}>
        <h1>Internet Kodovi</h1>
        <button className="button button-primary" onClick={() => setShowModal(true)}>
          + Dodaj Range
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedRange ? '1fr 2fr' : '1fr', gap: 'var(--spacing-xl)' }}>
        <div className="card">
          <h3 style={{ marginBottom: 'var(--spacing-lg)' }}>Range-ovi</h3>
          {ranges.length === 0 ? (
            <div className="empty-state">
              <p>Nema kreiranih range-ova</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
              {ranges.map((range) => {
                const totalCodes = Number(range.total_codes) || 0;
                const usedCodes = Number(range.used_codes_count) || 0;
                const unusedCodes = totalCodes - usedCodes;

                return (
                  <div
                    key={range.id}
                    onClick={() => setSelectedRange(range.id)}
                    style={{
                      padding: 'var(--spacing-md)',
                      background: selectedRange === range.id ? 'var(--color-bg)' : 'transparent',
                      border: `2px solid ${selectedRange === range.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ fontWeight: '600', marginBottom: 'var(--spacing-xs)' }}>
                      {range.start_code} - {range.end_code}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                      Iskorišteno: {usedCodes} / {totalCodes}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                      Slobodno: {unusedCodes}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
                      {new Date(range.created_at).toLocaleDateString('sr-RS')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {selectedRange && (
          <div className="card">
            <h3 style={{ marginBottom: 'var(--spacing-lg)' }}>
              Kodovi u Range-u
              <div style={{ fontSize: '0.875rem', fontWeight: 'normal', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
                Ukupno: {codes.length} kodova
              </div>
            </h3>

            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Kod</th>
                    <th>Status</th>
                    <th>Iskorišteno</th>
                    <th>Akcije</th>
                  </tr>
                </thead>
                <tbody>
                  {codes.map((code) => (
                    <tr key={code.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{code.code}</td>
                      <td>
                        <span className={`badge ${code.used ? 'badge-error' : 'badge-success'}`}>
                          {code.used ? 'Iskorišteno' : 'Slobodno'}
                        </span>
                      </td>
                      <td>
                        {code.used_at ? new Date(code.used_at).toLocaleString('sr-RS') : '-'}
                      </td>
                      <td>
                        {!code.used && (
                          <button
                            className="button button-secondary"
                            style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.875rem' }}
                            onClick={() => handleMarkAsUsed(code.id)}
                          >
                            Označi Iskorišteno
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 'var(--spacing-lg)' }}>Dodaj Novi Range</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Početni Kod *</label>
                <input
                  type="number"
                  className="input"
                  value={formData.start_code || ''}
                  onChange={(e) => setFormData({ ...formData, start_code: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Krajnji Kod *</label>
                <input
                  type="number"
                  className="input"
                  value={formData.end_code || ''}
                  onChange={(e) => setFormData({ ...formData, end_code: Number(e.target.value) })}
                  required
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
