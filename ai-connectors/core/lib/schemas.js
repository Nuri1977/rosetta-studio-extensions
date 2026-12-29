'use strict';
// Some servers give a setting of a tool several types at once, such as
// { type: ['array', 'null'], items: … }. Studio's Gemini models refuse a tool
// like that. The same as alternatives, { anyOf: [{ type: 'array', items: … },
// { type: 'null' }] }, means the same and works with every model.
// They also refuse a list that does not say what is in it, so it then says
// that anything may be. And they refuse fixed choices that are not text or are
// empty, such as { type: 'number', enum: [3600, 86400] }: those go in the description.
const ONLY_FOR = {
  array: ['items', 'prefixItems', 'minItems', 'maxItems', 'uniqueItems', 'contains', 'minContains', 'maxContains'],
  object: ['properties', 'required', 'additionalProperties', 'patternProperties', 'propertyNames', 'minProperties', 'maxProperties', 'dependentRequired'],
};
const ANYTHING = {};
const LISTS = ['anyOf', 'oneOf', 'allOf', 'prefixItems'];
const MAPS = ['properties', 'patternProperties', '$defs', 'definitions'];
const SINGLE = ['items', 'additionalProperties', 'not'];

const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const pick = (schema, keep) => Object.fromEntries(Object.entries(schema).filter(([key]) => keep(key)));

const oneTypeEach = (schema) => {
  if (!isObject(schema)) return schema;
  const result = { ...schema };
  LISTS.filter((key) => Array.isArray(result[key])).forEach((key) => { result[key] = result[key].map(oneTypeEach); });
  MAPS.filter((key) => isObject(result[key])).forEach((key) => {
    result[key] = Object.fromEntries(Object.entries(result[key]).map(([name, value]) => [name, oneTypeEach(value)]));
  });
  SINGLE.filter((key) => key in result).forEach((key) => { result[key] = Array.isArray(result[key]) ? result[key].map(oneTypeEach) : oneTypeEach(result[key]); });

  const choices = Array.isArray(result.enum) ? result.enum : 'const' in result ? [result.const] : [];
  if (choices.some((value) => (value === null ? choices.length === 1 : typeof value !== 'string' || !value))) {
    delete result.enum;
    delete result.const;
    const kinds = [...new Set(choices.map((value) => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value)))];
    if (!result.type) result.type = kinds.length > 1 ? kinds : kinds[0];
    result.description = [result.description, `${choices.length > 1 ? 'One of' : 'Always'}: ${choices.map((value) => JSON.stringify(value)).join(', ')}`].filter(Boolean).join('. ');
  }

  const special = Object.values(ONLY_FOR).flat();
  if (result.type === 'array' && !('items' in result) && !('prefixItems' in result)) result.items = ANYTHING;
  // Several plain types are fine as they are.
  if (!Array.isArray(result.type) || result.anyOf || !(result.type.includes('array') || special.some((key) => key in result))) return result;
  const moved = pick(result, (key) => special.includes(key));
  const { type: types } = result;
  return {
    ...pick(result, (key) => key !== 'type' && !special.includes(key)),
    anyOf: types.map((type) => ({ type, ...(type === 'array' && !moved.prefixItems ? { items: ANYTHING } : {}), ...pick(moved, (key) => (ONLY_FOR[type] || []).includes(key)) })),
  };
};

module.exports = { oneTypeEach };
