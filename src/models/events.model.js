const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'events.json');
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

async function readAll() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const clean = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
    const parsed = JSON.parse(clean);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw err;
  }
}

async function writeAll(items) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateCreate(body) {
  const errors = [];
  if (!isPlainObject(body)) {
    return ['Request body must be a JSON object'];
  }

  if (typeof body.title !== 'string' || body.title.trim().length === 0) {
    errors.push('title is required');
  }
  if (typeof body.city !== 'string' || body.city.trim().length === 0) {
    errors.push('city is required');
  }
  if (typeof body.date !== 'string' || !DATE_REGEX.test(body.date.trim())) {
    errors.push('date is required and must be YYYY-MM-DD');
  }
  if (
    typeof body.capacity !== 'number' ||
    !Number.isInteger(body.capacity) ||
    body.capacity <= 0
  ) {
    errors.push('capacity must be a positive integer');
  }

  return errors;
}

function validatePatch(body) {
  const errors = [];
  if (!isPlainObject(body)) {
    return ['Request body must be a JSON object'];
  }

  const allowedKeys = ['title', 'city', 'date', 'capacity'];
  const presentKeys = allowedKeys.filter((k) => Object.prototype.hasOwnProperty.call(body, k));
  if (presentKeys.length === 0) {
    errors.push('At least one field (title, city, date, capacity) is required');
  }

  if (Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('title must be a non-empty string');
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'city')) {
    if (typeof body.city !== 'string' || body.city.trim().length === 0) {
      errors.push('city must be a non-empty string');
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'date')) {
    if (typeof body.date !== 'string' || !DATE_REGEX.test(body.date.trim())) {
      errors.push('date must be YYYY-MM-DD');
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'capacity')) {
    if (
      typeof body.capacity !== 'number' ||
      !Number.isInteger(body.capacity) ||
      body.capacity <= 0
    ) {
      errors.push('capacity must be a positive integer');
    }
  }

  return errors;
}

async function findAll(filters = {}) {
  const events = await readAll();
  if (filters.city) {
    const target = String(filters.city).trim().toLowerCase();
    return events.filter((item) => String(item.city).toLowerCase() === target);
  }
  return events;
}

async function findById(id) {
  const events = await readAll();
  return events.find((item) => item.id === id) || null;
}

async function create(payload) {
  const events = await readAll();
  const now = new Date().toISOString();
  const item = {
    id: crypto.randomUUID(),
    title: payload.title.trim(),
    city: payload.city.trim(),
    date: payload.date.trim(),
    capacity: payload.capacity,
    createdAt: now,
    updatedAt: now
  };
  events.push(item);
  await writeAll(events);
  return item;
}

async function replaceById(id, payload) {
  const events = await readAll();
  const index = events.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const existing = events[index];
  const updated = {
    id: existing.id,
    title: payload.title.trim(),
    city: payload.city.trim(),
    date: payload.date.trim(),
    capacity: payload.capacity,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };
  events[index] = updated;
  await writeAll(events);
  return updated;
}

async function updateById(id, payload) {
  const events = await readAll();
  const index = events.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const existing = events[index];
  const updated = {
    ...existing,
    title: payload.title !== undefined ? payload.title.trim() : existing.title,
    city: payload.city !== undefined ? payload.city.trim() : existing.city,
    date: payload.date !== undefined ? payload.date.trim() : existing.date,
    capacity: payload.capacity !== undefined ? payload.capacity : existing.capacity,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };
  events[index] = updated;
  await writeAll(events);
  return updated;
}

async function removeById(id) {
  const events = await readAll();
  const index = events.findIndex((item) => item.id === id);
  if (index === -1) return false;

  events.splice(index, 1);
  await writeAll(events);
  return true;
}

module.exports = {
  validateCreate,
  validatePatch,
  findAll,
  findById,
  create,
  replaceById,
  updateById,
  removeById
};