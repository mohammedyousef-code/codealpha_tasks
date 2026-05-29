const Joi = require('joi');

exports.createProjectSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  description: Joi.string().max(1000).allow('', null),
  color: Joi.string().pattern(/^#[0-9a-fA-F]{6}$/).default('#e5c100')
});

exports.updateProjectSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  description: Joi.string().max(1000).allow('', null),
  color: Joi.string().pattern(/^#[0-9a-fA-F]{6}$/)
});

exports.addMemberSchema = Joi.object({
  user_id: Joi.number().integer().positive().required()
});