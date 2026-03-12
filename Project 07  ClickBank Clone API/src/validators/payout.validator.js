import Joi from 'joi';

export const validatePayoutRequest = (req, res, next) => {
  const schema = Joi.object({
    amount: Joi.number().positive().required(),
    paymentMethod: Joi.string().valid('paypal', 'bank_transfer', 'check').required(),
    paymentDetails: Joi.object({
      email: Joi.when('paymentMethod', {
        is: 'paypal',
        then: Joi.string().email().required()
      }),
      accountName: Joi.string(),
      accountNumber: Joi.string(),
      routingNumber: Joi.string(),
      address: Joi.string()
    }).required()
  });
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

export const validatePayoutProcess = (req, res, next) => {
  const schema = Joi.object({
    transactionId: Joi.string().required(),
    notes: Joi.string().optional()
  });
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};