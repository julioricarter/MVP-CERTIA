import {
  mockTechnicians,
  mockFamilias,
  mockSolicitudes,
  mockCalificaciones,
} from '../data/mockData';

// ─── Table IDs ────────────────────────────────────────────────────────────────
const TABLE_IDS = {
  tecnicos:      'tblwYdrRFJPTh8vgR',
  familias:      'tblfTLRGIi9dS98tB',
  solicitudes:   'tbltUvwSV0M35qDTV',
  calificaciones:'tblG9qMUsrwet1Hkc',
};

// ─── Config ───────────────────────────────────────────────────────────────────
const BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
const API_KEY = import.meta.env.VITE_AIRTABLE_API_KEY;
const USE_MOCK = !BASE_ID || !API_KEY;

const BASE_URL = `https://api.airtable.com/v0/${BASE_ID}`;

const headers = {
  Authorization: `Bearer ${API_KEY}`,
  'Content-Type': 'application/json',
};

// ─── Generic helpers ──────────────────────────────────────────────────────────
const fetchRecords = async (tableId, filterFormula = '', sortField = '') => {
  const url = new URL(`${BASE_URL}/${tableId}`);
  if (filterFormula) url.searchParams.set('filterByFormula', filterFormula);
  if (sortField) {
    url.searchParams.set('sort[0][field]', sortField);
    url.searchParams.set('sort[0][direction]', 'desc');
  }
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Airtable error ${res.status}`);
  }
  const data = await res.json();
  return data.records.map(r => ({ id: r.id, ...r.fields }));
};

const getRecord = async (tableId, id) => {
  const res = await fetch(`${BASE_URL}/${tableId}/${id}`, { headers });
  if (!res.ok) throw new Error(`Registro no encontrado`);
  const data = await res.json();
  return { id: data.id, ...data.fields };
};

const createRecord = async (tableId, fields) => {
  const res = await fetch(`${BASE_URL}/${tableId}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Airtable error ${res.status}`);
  }
  const data = await res.json();
  return { id: data.id, ...data.fields };
};

// ─── Técnicos ─────────────────────────────────────────────────────────────────
export const getTechnicians = async (filters = {}) => {
  if (USE_MOCK) {
    await delay(400);
    let result = [...mockTechnicians];
    if (filters.especialidad) result = result.filter(t => t.Especialidad === filters.especialidad);
    if (filters.zona) result = result.filter(t => t.Zona === filters.zona);
    return result;
  }
  const conditions = [];
  if (filters.especialidad) conditions.push(`{Especialidad}="${filters.especialidad}"`);
  if (filters.zona) conditions.push(`{Zona}="${filters.zona}"`);
  const formula = conditions.length > 1
    ? `AND(${conditions.join(',')})`
    : conditions[0] || '';
  return fetchRecords(TABLE_IDS.tecnicos, formula);
};

export const getTechnician = async (id) => {
  if (USE_MOCK) {
    await delay(300);
    return mockTechnicians.find(t => t.id === id) || null;
  }
  return getRecord(TABLE_IDS.tecnicos, id);
};

// ─── Familias ─────────────────────────────────────────────────────────────────
// Note: fields renamed without accents → Email, Telefono (no tilde)
export const getFamiliaByEmail = async (email) => {
  if (USE_MOCK) {
    await delay(300);
    return mockFamilias.find(f => f.Email === email) || null;
  }
  const records = await fetchRecords(
    TABLE_IDS.familias,
    `LOWER({Email})="${email.toLowerCase()}"`,
  );
  return records[0] || null;
};

export const getFamiliaByPhone = async (phone) => {
  if (USE_MOCK) {
    await delay(300);
    return mockFamilias[0];
  }
  const records = await fetchRecords(
    TABLE_IDS.familias,
    `{Telefono}="${phone}"`,
  );
  return records[0] || null;
};

// ─── Solicitudes ──────────────────────────────────────────────────────────────
export const updateSolicitud = async (id, fields) => {
  if (USE_MOCK) {
    await delay(200);
    const { mockSolicitudes } = await import('../data/mockData');
    const sol = mockSolicitudes.find(s => s.id === id);
    if (sol) Object.assign(sol, fields);
    return sol;
  }
  const res = await fetch(`${BASE_URL}/${TABLE_IDS.solicitudes}/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Airtable error ${res.status}`);
  }
  const data = await res.json();
  return { id: data.id, ...data.fields };
};

export const getSolicitud = async (id) => {
  if (USE_MOCK) {
    await delay(300);
    const { mockSolicitudes } = await import('../data/mockData');
    return mockSolicitudes.find(s => s.id === id) || null;
  }
  return getRecord(TABLE_IDS.solicitudes, id);
};

export const getSolicitudesByCliente = async (clienteId) => {
  if (USE_MOCK) {
    await delay(400);
    return mockSolicitudes.filter(s => s.ClienteId === clienteId);
  }
  return fetchRecords(
    TABLE_IDS.solicitudes,
    `{ClienteId}="${clienteId}"`,
    'Fecha',
  );
};

export const createSolicitud = async (fields) => {
  if (USE_MOCK) {
    await delay(600);
    const newRecord = { id: `sol${Date.now()}`, ...fields };
    mockSolicitudes.unshift(newRecord);
    return newRecord;
  }
  return createRecord(TABLE_IDS.solicitudes, fields);
};

// ─── Calificaciones ───────────────────────────────────────────────────────────
// Note: field renamed TécnicoId → TecnicoId (no accent, Airtable formula bug)
export const getCalificacionesByTecnico = async (tecnicoId) => {
  if (USE_MOCK) {
    await delay(300);
    return mockCalificaciones.filter(c => c.TecnicoId === tecnicoId);
  }
  return fetchRecords(
    TABLE_IDS.calificaciones,
    `{TecnicoId}="${tecnicoId}"`,
    'Fecha',
  );
};

export const createCalificacion = async (fields) => {
  if (USE_MOCK) {
    await delay(500);
    const newRecord = { id: `cal${Date.now()}`, ...fields };
    mockCalificaciones.unshift(newRecord);
    const sol = mockSolicitudes.find(s => s.id === fields.SolicitudId);
    if (sol) sol.Calificado = true;
    return newRecord;
  }
  return createRecord(TABLE_IDS.calificaciones, fields);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const isMockMode = () => USE_MOCK;
