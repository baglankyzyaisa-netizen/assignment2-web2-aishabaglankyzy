function getInfo(req, res) {
  res.json({
    name: 'Aisha Baglankyzy',
    group: 'SE-2537',
    variant: 4,
    resource: 'Products',
    endpoints: [
      'GET /',
      'GET /api/products',
      'GET /api/products?category=<value>',
      'GET /api/products/:id',
      'POST /api/products',
      'PUT /api/products/:id',
      'PATCH /api/products/:id',
      'DELETE /api/products/:id',
    ],
  });
}

module.exports = { getInfo };
