/**
 * Template registry: pure data, no React.
 *
 * Templates are registered once and read-only afterwards. The registry is
 * the single lookup point for the picker UI and programmatic access.
 */
import type { TemplateDefinition } from './templateTypes';
import { CONTACT_FORM_TEMPLATE } from './contactForm';
import { EMPLOYEE_REGISTRATION_TEMPLATE } from './employeeRegistration';

/** Ordered registry of built-in templates. */
const registry = new Map<string, TemplateDefinition>();

/** Register a template. Throws on duplicate ids (loud drift detection). */
export function registerTemplate(template: TemplateDefinition): void {
  if (registry.has(template.id)) {
    throw new Error(`Duplicate template id: "${template.id}"`);
  }

  registry.set(template.id, structuredClone(template));
}

/** Look up one template by id. */
export function getTemplate(id: string): TemplateDefinition | undefined {
  return registry.get(id);
}

/** All registered templates in registration order. */
export function listTemplates(): TemplateDefinition[] {
  return [...registry.values()];
}

export function hasTemplate(id: string): boolean {
  return registry.has(id);
}

// Built-in templates.
registerTemplate(CONTACT_FORM_TEMPLATE);
registerTemplate(EMPLOYEE_REGISTRATION_TEMPLATE);
