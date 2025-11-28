import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAgents, createAgent } from '../api/agents';
import type { Agent, CreateAgentData } from '../types';

export const AgentsPage = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<CreateAgentData>({ name: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const data = await getAgents();
      setAgents(data.agents);
    } catch (error) {
      console.error('Error fetching agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await createAgent(formData);
      setShowModal(false);
      setFormData({ name: '', email: '' });
      fetchAgents();
    } catch (error) {
      console.error('Error creating agent:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Učitavanje agenata...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)' }}>
        <h1>Agenti</h1>
        <button className="button button-primary" onClick={() => setShowModal(true)}>
          + Dodaj Agenta
        </button>
      </div>

      {agents.length === 0 ? (
        <div className="empty-state">
          <h3>Nema agenata</h3>
          <p>Kliknite na dugme "Dodaj Agenta" da kreirate prvog agenta</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Ime</th>
                <th>Email</th>
                <th>Broj Blokova</th>
                <th>Datum Kreiranja</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => (
                <tr key={agent.id} onClick={() => navigate(`/agents/${agent.id}`)}>
                  <td>{agent.name}</td>
                  <td>{agent.email || '-'}</td>
                  <td>{agent.block_count || 0}</td>
                  <td>{new Date(agent.created_at).toLocaleDateString('sr-RS')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 'var(--spacing-lg)' }}>Dodaj Novog Agenta</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Ime *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
