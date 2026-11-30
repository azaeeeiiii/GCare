import { useEffect, useState } from 'react';
import { api } from './http';

export const ALERT_LEVELS = {
  critical: { label: 'Critical', color: '#a00000' },
  warning: { label: 'Warning', color: '#c2570c' },
  advisory: { label: 'Advisory', color: '#2f6f9f' },
};

export const ALERTS = [];

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  useEffect(() => {
    api('/alerts')
      .then(({ rows }) => {
        setAlerts(
          rows.map((a) => ({
            id: a.id,
            level: a.level,
            title: a.title,
            area: a.area,
            issuedAt: a.issued_at,
            active: a.active,
            body: a.body,
          })),
        );
      })
      .catch(() => setAlerts([]));
  }, []);
  return alerts;
}

/* Admin */
export async function fetchAllAlerts() {
  try {
    const { rows } = await api('/alerts');
    return { rows, error: null };
  } catch (err) {
    return { rows: [], error: err };
  }
}

export async function createAlert(payload) {
  try {
    await api('/admin/alerts', { method: 'POST', body: JSON.stringify(payload) });
    return { error: null };
  } catch (err) {
    return { error: err };
  }
}

export async function setAlertActive(id, active) {
  try {
    await api(`/admin/alerts/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
    return { error: null };
  } catch (err) {
    return { error: err };
  }
}

export async function removeAlert(id) {
  try {
    await api(`/admin/alerts/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (err) {
    return { error: err };
  }
}
