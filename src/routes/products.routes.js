const express = require('express');
const productsController = require('../controllers/products.controller');
const { validateProduct } = require('../models/products.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(productsController.getAll)
  .post(validate(validateProduct), productsController.create)
  .all(methodNotAllowed('GET', 'POST'));

router
  .route('/:id')
  .get(productsController.getOne)
  .put(validate(validateProduct), productsController.replace)
  .patch(validate(validateProduct, { partial: true }), productsController.update)
  .delete(productsController.remove)
  .all(methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE'));

module.exports = router;
