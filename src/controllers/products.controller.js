const productsModel = require('../models/products.model');

function sendProductNotFound(res) {
  res.status(404).json({ error: { status: 404, message: 'Product not found' } });
}

async function getAll(req, res) {
  // ?category=a&category=b arrives as an array; only the first value is used.
  const [category] = [req.query.category].flat();
  const products = await productsModel.findAll(category);
  res.json({ count: products.length, data: products });
}

async function getOne(req, res) {
  const product = await productsModel.findById(req.params.id);
  if (!product) {
    return sendProductNotFound(res);
  }
  res.json({ data: product });
}

async function create(req, res) {
  const product = await productsModel.create(req.body);
  res.status(201).set('Location', `/api/products/${product.id}`).json({ data: product });
}

async function replace(req, res) {
  const product = await productsModel.replace(req.params.id, req.body);
  if (!product) {
    return sendProductNotFound(res);
  }
  res.json({ data: product });
}

async function update(req, res) {
  const product = await productsModel.update(req.params.id, req.body);
  if (!product) {
    return sendProductNotFound(res);
  }
  res.json({ data: product });
}

async function remove(req, res) {
  const removed = await productsModel.remove(req.params.id);
  if (!removed) {
    return sendProductNotFound(res);
  }
  res.status(204).end();
}

module.exports = { getAll, getOne, create, replace, update, remove };
