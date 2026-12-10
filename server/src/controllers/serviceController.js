const Service = require("../models/Service");
const { paginate } = require("../utils/queryFeatures");

exports.list = async (req, res, next) => {
  try {
    // customers/providers only see active services, admins see all
    const base = req.user.role === "admin" ? {} : { active: true, available: true };
    const filters = { ...req.query };
    if (filters.area) {
      base.$and = [{ $or: [{ areas: filters.area }, { areas: { $size: 0 } }] }];
      delete filters.area;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      base.basePrice = {};
      if (filters.minPrice !== undefined) base.basePrice.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) base.basePrice.$lte = filters.maxPrice;
      delete filters.minPrice;
      delete filters.maxPrice;
    }
    res.json(
      await paginate(Service, base, filters, {
        searchFields: ["name", "description"],
        filterFields: req.user.role === "admin" ? ["category", "available"] : ["category"],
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

exports.remove = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: { active: false, available: false } },
      { new: true, runValidators: true }
    );
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json({ message: "Service deactivated", service });
  } catch (e) {
    next(e);
  }
};
