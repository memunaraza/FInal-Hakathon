const Service = require("../models/Service");
const { paginate } = require("../utils/queryFeatures");

exports.list = async (req, res, next) => {
  try {
    // customers/providers only see active services, admins see all
    const base = req.user.role === "admin" ? {} : { active: true };
    res.json(
      await paginate(Service, base, req.query, {
        searchFields: ["name", "description"],
        filterFields: ["category"],
        sortFields: ["createdAt", "name", "basePrice"],
        defaultSort: "name",
      })
    );
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    res.status(201).json({ service: await Service.create(req.body) });
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json({ service });
  } catch (e) {
    next(e);
  }
};
