import Ajv from 'ajv';

const number = { type: 'number' };
const positive = { ...number, exclusiveMinimum: 0 };
const text = { type: 'string', pattern: '\\S' };
const kebab = { type: 'string', pattern: '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$' };

function record(required, optional = {}) {
  return {
    type: 'object',
    properties: { ...required, ...optional },
    required: Object.keys(required),
    additionalProperties: false,
  };
}

function shape(type, fields, optional) {
  return record({ type: { const: type }, ...fields }, { fill: { type: 'boolean' }, ...optional });
}

// Each target supports a single stroke width per icon. Reject unsupported
// properties here instead of silently rendering them only on the design sheet.
const schema = record({
  name: kebab,
  label: text,
  source: text,
  group: kebab,
  grid: { const: [16, 16] },
  safeArea: { const: [1, 1, 14, 14] },
  mode: { const: 'mono' },
  pixels: {
    type: 'array', minItems: 16, maxItems: 16,
    items: { type: 'string', pattern: '^[.#]{16}$' },
  },
  smooth: record({
    shapes: {
      type: 'array', minItems: 1,
      items: {
        type: 'object',
        discriminator: { propertyName: 'type' },
        oneOf: [
          shape('circle', { cx: number, cy: number, r: positive }),
          shape('ellipse', { cx: number, cy: number, rx: positive, ry: positive }),
          shape('rect', { x: number, y: number, width: positive, height: positive },
            { rx: { ...number, minimum: 0 } }),
          shape('line', { x1: number, y1: number, x2: number, y2: number }),
          shape('path', { d: text }),
        ],
      },
    },
  }, { strokeWidth: positive }),
});

const ajv = new Ajv({ discriminator: true });
const validate = ajv.compile(schema);

export function validateSource(icon) {
  if (!validate(icon)) throw new Error(ajv.errorsText(validate.errors, { dataVar: 'icon' }));
}
