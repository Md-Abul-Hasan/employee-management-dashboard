// src/lib/api.js

const API_BASE = '/api';  // Now same origin, no CORS issues

export const api = {
    getEmployees: async (params = {}) => {
        const searchParams = new URLSearchParams(params);
        const res = await fetch(`${API_BASE}/employees?${searchParams}`);
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
    },

    addEmployee: async (data) => {
        const res = await fetch(`${API_BASE}/employees`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('Failed to add');
        return res.json();
    },

    updateEmployee: async (id, data) => {
        const res = await fetch(`${API_BASE}/employees?id=${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('Failed to update');
        return res.json();
    },
};