const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Reusable pagination + search + filter + sort.
 * GET /x?page=2&limit=10&search=abc&status=done&sort=-createdAt
 *
 * baseFilter is always applied and cannot be overridden by the query string (this is where
 * ownership rules go, e.g. { customer: userId }).
 * Only whitelisted filter fields and only plain strings are accepted (blocks operator injection).
 */
async function paginate(Model, baseFilter, query, opts = {}) {
  const {
    searchFields = [],
    filterFields = [],
    sortFields = ["createdAt"],
    defaultSort = "-createdAt",
    select,
    populate,
  } = opts;

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 50);

  const filter = { ...baseFilter };
  for (const f of filterFields) {
    if (typeof query[f] === "string" && query[f] !== "") filter[f] = query[f];
  }

  if (typeof query.search === "string" && query.search.trim() && searchFields.length) {
    const rx = new RegExp(escapeRegex(query.search.trim().slice(0, 50)), "i");
    filter.$or = searchFields.map((f) => ({ [f]: rx }));
  }

  let sort = defaultSort;
  if (typeof query.sort === "string") {
    const field = query.sort.replace(/^-/, "");
    if (sortFields.includes(field)) sort = query.sort;
  }

  let q = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  if (select) q = q.select(select);
  if (populate) q = q.populate(populate);

  const [data, total] = await Promise.all([q, Model.countDocuments(filter)]);
  return { data, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } };
}

// ?from=2026-01-01&to=2026-01-31  ->  { createdAt: { $gte, $lte } } (or {})
function dateRangeFilter(query, field = "createdAt") {
  const range = {};
  const from = new Date(query.from);
  const to = new Date(query.to);
  if (typeof query.from === "string" && !isNaN(from)) range.$gte = from;
  if (typeof query.to === "string" && !isNaN(to)) {
    to.setHours(23, 59, 59, 999);
    range.$lte = to;
  }
  return Object.keys(range).length ? { [field]: range } : {};
}

module.exports = { paginate, dateRangeFilter };
