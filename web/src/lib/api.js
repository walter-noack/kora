const BASE = import.meta.env.VITE_API_URL ?? '/api';
function getToken() {
    return localStorage.getItem('token');
}
async function request(path, options = {}) {
    const token = getToken();
    const hasBody = options.body !== undefined;
    const res = await fetch(`${BASE}${path}`, {
        ...options,
        headers: {
            ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
    if (res.status === 204 || res.headers.get('content-length') === '0')
        return undefined;
    const data = await res.json();
    if (!res.ok)
        throw new Error(data.error ?? 'Error desconocido');
    return data;
}
export const api = {
    get: (path) => request(path),
    post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
    put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
    patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
    del: (path) => request(path, { method: 'DELETE' }),
};
