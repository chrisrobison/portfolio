// Minimal JSON Schema (2020-12 subset) validator + catalog cross-reference checks.
// Zero dependencies by design: the catalog schema uses ~a dozen keywords, so a
// 100-line validator is cheaper to maintain than a vendored library.
// Supported: type, enum, const, pattern, format(date), required, properties,
// additionalProperties(false), items, minItems/maxItems, minLength/maxLength,
// minimum/maximum, $ref(#/$defs/...), allOf, if/then.

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (Number.isInteger(v)) return 'integer';
  return typeof v;
}
function matchesType(v, t) {
  const actual = typeOf(v);
  return t === actual || (t === 'number' && actual === 'integer');
}

export function validateSchema(data, schema, root = schema, path = '$', errors = []) {
  if (schema.$ref) {
    const target = schema.$ref.replace(/^#\//, '').split('/').reduce((o, k) => o?.[k], root);
    if (!target) { errors.push(`${path}: unresolved $ref ${schema.$ref}`); return errors; }
    return validateSchema(data, target, root, path, errors);
  }
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some(t => matchesType(data, t))) {
      errors.push(`${path}: expected ${types.join('|')}, got ${typeOf(data)}`);
      return errors;
    }
  }
  if ('const' in schema && data !== schema.const) errors.push(`${path}: must equal ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(data)) errors.push(`${path}: "${data}" not in [${schema.enum.join(', ')}]`);
  if (typeof data === 'string') {
    if (schema.pattern && !new RegExp(schema.pattern).test(data)) errors.push(`${path}: "${data}" fails pattern ${schema.pattern}`);
    if (schema.minLength != null && data.length < schema.minLength) errors.push(`${path}: shorter than ${schema.minLength}`);
    if (schema.maxLength != null && data.length > schema.maxLength) errors.push(`${path}: longer than ${schema.maxLength} (${data.length})`);
    if (schema.format === 'date' && !DATE.test(data)) errors.push(`${path}: "${data}" is not YYYY-MM-DD`);
  }
  if (typeof data === 'number') {
    if (schema.minimum != null && data < schema.minimum) errors.push(`${path}: below minimum ${schema.minimum}`);
    if (schema.maximum != null && data > schema.maximum) errors.push(`${path}: above maximum ${schema.maximum}`);
  }
  if (Array.isArray(data)) {
    if (schema.minItems != null && data.length < schema.minItems) errors.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems != null && data.length > schema.maxItems) errors.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.items) data.forEach((v, i) => validateSchema(v, schema.items, root, `${path}[${i}]`, errors));
  }
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    for (const k of schema.required || []) if (!(k in data)) errors.push(`${path}: missing required "${k}"`);
    const props = schema.properties || {};
    for (const [k, v] of Object.entries(data)) {
      if (props[k]) validateSchema(v, props[k], root, `${path}.${k}`, errors);
      else if (schema.additionalProperties === false) errors.push(`${path}: unexpected property "${k}"`);
    }
  }
  for (const sub of schema.allOf || []) validateSchema(data, sub, root, path, errors);
  if (schema.if) {
    if (validateSchema(data, schema.if, root, path, []).length === 0 && schema.then) validateSchema(data, schema.then, root, path, errors);
  }
  return errors;
}

// Semantic checks JSON Schema cannot express.
export function checkCatalog(catalog, { capabilityIds, fileExists = () => true, publicCatalog = true } = {}) {
  const errors = [], warnings = [];
  const ids = new Set();
  for (const p of catalog.projects || []) {
    const at = `project "${p.id}"`;
    if (ids.has(p.id)) errors.push(`${at}: duplicate id`);
    ids.add(p.id);
    const evidenceIds = new Set((p.evidence || []).map(e => e.id));
    if (evidenceIds.size !== (p.evidence || []).length) errors.push(`${at}: duplicate evidence ids`);
    for (const c of p.categories || []) if (capabilityIds && !capabilityIds.has(c)) errors.push(`${at}: unknown category "${c}"`);
    for (const c of p.capabilities || []) {
      if (capabilityIds && !capabilityIds.has(c.id)) errors.push(`${at}: unknown capability "${c.id}"`);
      for (const e of c.evidence) if (!evidenceIds.has(e)) errors.push(`${at}: capability "${c.id}" cites missing evidence "${e}"`);
    }
    for (const s of p.screenshots || []) if (!fileExists(s.path)) errors.push(`${at}: screenshot file missing: ${s.path}`);
    if (p.status === 'production' && !p.verification?.productionVerified) errors.push(`${at}: status production without productionVerified`);
    if (p.featured && !p.verification?.sourceReviewed) errors.push(`${at}: featured but source not reviewed`);
    if (p.verification?.demoVerified && !p.verification?.sourceReviewed) warnings.push(`${at}: demoVerified without sourceReviewed`);
    if (publicCatalog) {
      if (p.visibility !== 'public') errors.push(`${at}: non-public project (${p.visibility}) in public catalog`);
      for (const r of p.repositories || []) if (r.visibility !== 'public') errors.push(`${at}: private repository listed in public catalog`);
    }
    for (const evi of p.evidence || []) if (evi.confidence === 'readme-only') warnings.push(`${at}: evidence "${evi.id}" is README-only`);
  }
  for (const p of catalog.projects || []) for (const r of p.relatedProjects || []) {
    if (!ids.has(r)) warnings.push(`project "${p.id}": relatedProject "${r}" not in this catalog`);
  }
  return { errors, warnings };
}
