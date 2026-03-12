import Joi from 'joi';

export const validateTrackingLink = (req, res, next) => {
  const schema = Joi.object({
    productId: Joi.string().uuid().required()
  });
  
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};