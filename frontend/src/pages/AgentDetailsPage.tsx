import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAgentById } from '../api/agents';
import type { Agent, Block } from '../types';

export const AgentDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchAgentDetails(Number(id));
    }
  }, [id]);

  const fetchAgentDetails = async (agentId: number) => {
    try {
      setLoading(true);
      const data = await getAgentById(agentId);
      setAgent(data.agent);
      setBlocks(data.blocks);
    } catch (error) {
      console.error('Error fetching agent details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Učitavanje podataka...</div>;
  }

  if (!agent) {
    return <div className="empty-state">Agent nije pronađen</div>;
  }

  return (
    <div>
      <button
        className="button button-secondary"
        onClick={() => navigate('/agents')}
        style={{ marginBottom: 'var(--spacing-lg)' }}
      >
        ← Nazad na Agente
      </button>

      <div className="card" style={{ marginBottom: 'var(--spacing-xl)' }}>
        <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Profil Agenta</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
          <div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Ime</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '500' }}>{agent.name}</div>
          </div>
          <div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Email</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '500' }}>{agent.email || '-'}</div>
          </div>
          <div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Datum Kreiranja</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '500' }}>
              {new Date(agent.created_at).toLocaleDateString('sr-RS')}
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Ukupno Blokova</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '500' }}>{blocks.length}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 'var(--spacing-lg)' }}>Historija Blokova</h2>
        {blocks.length === 0 ? (
          <div className="empty-state">
            <p>Agent još nema zaduženih blokova</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Serijski Brojevi</th>
                <th>Datum Zaduženja</th>
                <th>Provjereno</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {blocks.map((block) => {
                const totalSlips = Number(block.total_slips) || 0;
                const checkedSlips = Number(block.checked_slips_count) || 0;
                const isComplete = totalSlips > 0 && checkedSlips === totalSlips;

                return (
                  <tr key={block.id} onClick={() => navigate(`/blocks/${block.id}`)}>
                    <td>{block.serial_start} - {block.serial_end}</td>
                    <td>{new Date(block.assigned_at).toLocaleDateString('sr-RS')}</td>
                    <td>{checkedSlips} / {totalSlips}</td>
                    <td>
                      <span className={`badge ${isComplete ? 'badge-success' : 'badge-warning'}`}>
                        {isComplete ? 'Završen' : 'U Toku'}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/blocks/${block.id}`}
                        className="button button-secondary"
                        style={{ padding: 'var(--spacing-xs) var(--spacing-md)' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        Otvori
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
