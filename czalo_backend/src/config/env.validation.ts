import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV:  Joi.string().valid('development', 'production', 'test').default('development'),
  PORT:      Joi.number().default(3000),

  DB_HOST:     Joi.string().required(),
  DB_PORT:     Joi.number().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_DATABASE: Joi.string().required(),

  JWT_SECRET:          Joi.string().min(32).required(),
  JWT_EXPIRES_IN:      Joi.string().default('15m'),
  JWT_REFRESH_SECRET:  Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  ENCRYPTION_KEY: Joi.string().min(16).required(),

  // Payment webhooks — optional, but checked at runtime when webhook arrives
  SEPAY_WEBHOOK_SECRET: Joi.string().optional(),
  MOMO_WEBHOOK_SECRET:  Joi.string().optional(),
  ZALOPAY_KEY2:         Joi.string().optional(),
}).options({ allowUnknown: true, abortEarly: false });
