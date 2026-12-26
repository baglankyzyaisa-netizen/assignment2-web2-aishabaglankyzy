const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'products.json');

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const FIELD_RULES = {
  name: { isValid: isNonEmptyString, message: 'name must be a non-empty string' },
  category: { isValid: isNonEmptyString, message: 'category must be a non-empty string' },
  price: {
    isValid: (value) => Number.isFinite(value) && value >= 0,
    message: 'price must be a number >= 0',
  },
  inStock: {
    isValid: (value) => typeof value === 'boolean',
    message: 'inStock must be a boolean',
  },
};

// Collects every problem; `clean` keeps only known fields, so id and dates cannot be overwritten.
function validateProduct(data, isPartial = false) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { errors: ['request body must be a JSON object'], clean: {} };
  }

  const errors = [];
  const clean = {};

  for (const [field, rule] of Object.entries(FIELD_RULES)) {
    if (isPartial && !Object.hasOwn(data, field)) {
      continue;
    }

    const value = data[field];
    if (value === undefined || value === null || value === '') {
      errors.push(`${field} is required`);
    } else if (!rule.isValid(value)) {
      errors.push(rule.message);
    } else {
      clean[field] = typeof value === 'string' ? value.trim() : value;
    }
  }

  return { errors, clean };
}

async function readProducts() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf-8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeProducts(products) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(products, null, 2)}\n`, 'utf-8');
}

async function findAll(category) {
  const products = await readProducts();
  if (!category) {
    return products;
  }
  return products.filter(
    (product) => product.category.toLowerCase() === category.toLowerCase()
  );
}

async function findById(id) {
  const products = await readProducts();
  return products.find((product) => product.id === id);
}

async function create(fields) {
  const products = await readProducts();
  const now = new Date().toISOString();
  const product = { id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now };
  products.push(product);
  await writeProducts(products);
  return product;
}

async function replace(id, fields) {
  const products = await readProducts();
  const index = products.findIndex((product) => product.id === id);
  if (index === -1) {
    return null;
  }

  products[index] = {
    id,
    ...fields,
    createdAt: products[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeProducts(products);
  return products[index];
}

async function update(id, fields) {
  const products = await readProducts();
  const index = products.findIndex((product) => product.id === id);
  if (index === -1) {
    return null;
  }

  products[index] = { ...products[index], ...fields, updatedAt: new Date().toISOString() };
  await writeProducts(products);
  return products[index];
}

async function remove(id) {
  const products = await readProducts();
  const remaining = products.filter((product) => product.id !== id);
  if (remaining.length === products.length) {
    return false;
  }

  await writeProducts(remaining);
  return true;
}

module.exports = { validateProduct, findAll, findById, create, replace, update, remove };
