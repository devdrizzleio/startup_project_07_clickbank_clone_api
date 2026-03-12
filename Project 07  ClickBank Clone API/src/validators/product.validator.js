import Joi from 'joi';
import { COMMISSION_TYPES } from '../constants/commission-types.js';

export const validateProduct = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().positive().required(),
    commissionType: Joi.string().valid(...Object.values(COMMISSION_TYPES)).required(),
    commissionValue: Joi.when('commissionType', {
      switch: [
        { is: COMMISSION_TYPES.FLAT, then: Joi.number().positive().required() },
        { is: COMMISSION_TYPES.PERCENTAGE, then: Joi.number().min(0).max(100).required() },
        { is: COMMISSION_TYPES.TIERED, then: Joi.optional() }
      ]
    }),
    baseCommissionRate: Joi.number().min(0).max(100).default(30),
    recurring: Joi.boolean().default(false),
    recurringInterval: Joi.when('recurring', {
      is: true,
      then: Joi.string().valid('monthly', 'yearly').required()
    })
  });
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

export const validateProductUpdate = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string(),
    description: Joi.string(),
    price: Joi.number().positive(),
    active: Joi.boolean()
  }).min(1);
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};