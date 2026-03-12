import Joi from 'joi';
import { SALE_STATUS } from '../constants/commission-types.js';

export const validateSale = (req, res, next) => {
  const schema = Joi.object({
    trackingId: Joi.string().length(10).required(),
    productId: Joi.string().uuid().required(),
    amount: Joi.number().positive().required(),
    idempotencyKey: Joi.string().required()
  });
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

export const validateSaleStatus = (req, res, next) => {
  const schema = Joi.object({
    status: Joi.string().valid(...Object.values(SALE_STATUS)).required()
  });
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};