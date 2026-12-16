import { SVG, analyseSVGStructure, validateColors, cleanupSVG } from '@iconify/tools';
import { parsePathToCommands } from './smooth.mjs';

const attributes = new Set([
  'd', 'fill', 'fill-rule', 'shape-rendering', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
]);

export function validateIconSVG(source) {
  const svg = new SVG(source);
  const root = svg.$svg;
  const { width, height, viewBox, xmlns } = root.attribs;
  if (width !== '16' || height !== '16' || viewBox !== '0 0 16 16' ||
      xmlns !== 'http://www.w3.org/2000/svg' || Object.keys(root.attribs).length !== 4) {
    throw new Error('Expected a 16×16 SVG with viewBox="0 0 16 16"');
  }
  // Reject unsupported input before cleanup can silently remove it.
  const { elements } = analyseSVGStructure(svg);
  if (!root.children.length || elements.size !== root.children.length + 1) {
    throw new Error('Expected a flat list of SVG paths');
  }
  for (const node of root.children) {
    if (node.tag !== 'path' || node.children.length ||
        Object.keys(node.attribs).some(key => !attributes.has(key))) {
      throw new Error('Unsupported SVG element or attribute');
    }
    const { fill, stroke, d } = node.attribs;
    if (![fill, stroke].includes('currentColor') || !['none', 'currentColor'].includes(fill) ||
        (stroke !== undefined && !['none', 'currentColor'].includes(stroke))) {
      throw new Error('Each path must use currentColor');
    }
    parsePathToCommands(d);
  }
  validateColors(svg, true);
  cleanupSVG(svg);
}
