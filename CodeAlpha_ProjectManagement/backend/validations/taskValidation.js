const Joi = require('joi');

exports.createTaskSchema = Joi.object({
  project_id: Joi.number().integer().positive().required(),
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(2000).allow('', null),
  status: Joi.string().valid('todo','in_progress','review','done').default('todo'),
  priority: Joi.string().valid('low','medium','high').default('medium'),
  assigned_to: Joi.number().integer().positive().allow(null),
  due_date: Joi.date().iso().allow(null)
});

exports.updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(2000).allow('', null),
  status: Joi.string().valid('todo','in_progress','review','done'),
  priority: Joi.string().valid('low','medium','high'),
  assigned_to: Joi.number().integer().positive().allow(null),
  due_date: Joi.date().iso().allow(null)
});

exports.patchStatusSchema = Joi.object({
  status: Joi.string().valid('todo','in_progress','review','done').required()
});

exports.commentSchema = Joi.object({
  content: Joi.string().min(1).max(2000).required()
});