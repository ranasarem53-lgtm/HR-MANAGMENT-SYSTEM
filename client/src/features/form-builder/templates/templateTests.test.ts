/**
 * Template system tests: registry access, instantiation, fresh ids and
 * full independence of the produced form from its template.
 */
import { describe, expect, it } from 'vitest';
import {
  createFormFromTemplate,
  type TemplateDefinition,
} from './templateTypes';
import {
  getTemplate,
  hasTemplate,
  listTemplates,
  registerTemplate,
} from './templateRegistry';
import { CONTACT_FORM_TEMPLATE } from './contactForm';
import { EMPLOYEE_REGISTRATION_TEMPLATE } from './employeeRegistration';
import { getFieldKey } from '../utils/getFieldKey';

describe('template registry', () => {
  it('registers and exposes the two built-in templates', () => {
    expect(hasTemplate('contact-form')).toBe(true);
    expect(hasTemplate('employee-registration')).toBe(true);

    const contact = getTemplate('contact-form');
    const employee = getTemplate('employee-registration');

    expect(contact?.title).toBe('Contact Form');
    expect(employee?.title).toBe('Employee Registration');
    expect(contact?.fields.length).toBeGreaterThan(0);
    expect(employee?.fields.length).toBeGreaterThan(0);
  });

  it('listTemplates returns all registered templates', () => {
    const ids = listTemplates().map((template) => template.id);

    expect(ids).toContain('contact-form');
    expect(ids).toContain('employee-registration');
  });

  it('rejects duplicate template ids', () => {
    expect(() => registerTemplate(CONTACT_FORM_TEMPLATE)).toThrowError(
      /duplicate/i,
    );
  });

  it('getTemplate returns undefined for unknown ids', () => {
    expect(getTemplate('no-such-template')).toBeUndefined();
  });
});

describe('createFormFromTemplate', () => {
  it('creates a valid FormDefinition from a template', () => {
    const form = createFormFromTemplate(CONTACT_FORM_TEMPLATE);

    expect(form.title).toBe('Contact Form');
    expect(form.description).toBe(CONTACT_FORM_TEMPLATE.description);
    expect(form.schemaVersion).toBe(1);
    expect(form.createdAt).toBeTruthy();
    expect(form.updatedAt).toBeTruthy();
    expect(form.fields).toHaveLength(CONTACT_FORM_TEMPLATE.fields.length);

    // Every template field maps to a valid field variant with labels
    // preserved and required flags intact (validation rules untouched).
    form.fields.forEach((field, index) => {
      const source = CONTACT_FORM_TEMPLATE.fields[index];

      expect(field.type).toBe(source?.type);
      expect(field.label).toBe(source?.label);
      expect(field.required).toBe(source?.required);
    });
  });

  it('generates fresh unique field ids and names on every call', () => {
    const first = createFormFromTemplate(CONTACT_FORM_TEMPLATE);
    const second = createFormFromTemplate(CONTACT_FORM_TEMPLATE);

    const firstIds = new Set(first.fields.map((field) => field.id));
    expect(firstIds.size).toBe(first.fields.length);

    const secondIds = new Set(second.fields.map((field) => field.id));
    for (const id of secondIds) {
      expect(firstIds.has(id)).toBe(false);
    }

    // Names are present and unique inside each generated form.
    const names = first.fields.map(getFieldKey);
    expect(new Set(names).size).toBe(names.length);
  });

  it('uses the injectable id generator', () => {
    let counter = 0;
    const form = createFormFromTemplate(CONTACT_FORM_TEMPLATE, {
      idGenerator: () => `gen-${++counter}`,
    });

    expect(form.id).toBe('gen-1');
    expect(form.fields.map((field) => field.id)).toEqual([
      'gen-2',
      'gen-3',
      'gen-4',
      'gen-5',
      'gen-6',
    ]);
  });

  it('is fully independent of the template (no shared references)', () => {
    const template = getTemplate('contact-form');
    if (!template) throw new Error('contact-form must be registered');

    const before = structuredClone(template);
    const form = createFormFromTemplate(template);

    // Mutate every part of the generated form.
    form.title = 'Mutated';
    form.fields[0] = {
      ...form.fields[0],
      label: 'Mutated label',
      required: !form.fields[0]?.required,
    };

    const firstField = template.fields[0];
    if (firstField && 'options' in form.fields[1] === false) {
      // no-op guard to satisfy strict narrowing in editors
    }

    if ('options' in (form.fields[2] ?? {})) {
      (form.fields[2] as { options: unknown[] }).options.push({
        value: 'hack',
        label: 'Hack',
      });
    }

    // The template is untouched.
    expect(template).toEqual(before);
  });

  it('editing the template later never changes an already created form', () => {
    const custom: TemplateDefinition = {
      id: 'mutability-probe',
      title: 'Probe',
      fields: [
        { type: 'text', label: 'One', required: true },
      ],
    };

    const form = createFormFromTemplate(custom, {
      idGenerator: () => 'fixed-id',
    });

    // Mutate the template object afterwards.
    custom.title = 'Changed';
    custom.fields[0] = { type: 'text', label: 'Changed' };

    expect(form.title).toBe('Probe');
    expect(form.fields[0]?.label).toBe('One');
    expect(form.fields[0]?.required).toBe(true);
  });

  it('instantiates both built-in templates with remapped conditional rules', () => {
    const contact = createFormFromTemplate(CONTACT_FORM_TEMPLATE);
    const employee = createFormFromTemplate(EMPLOYEE_REGISTRATION_TEMPLATE);

    // Contact: 'companySize' depends on 'topic'.
    const topic = contact.fields[2];
    const companySize = contact.fields[4];

    expect(topic?.meta?.['templateKey']).toBe('topic');
    expect(companySize?.condition).toBeDefined();

    const contactRule = companySize?.condition?.rules[0];
    expect(contactRule?.fieldId).toBe(topic?.id);

    // Employee: 'contractEnd' depends on 'employmentType'.
    const employmentType = employee.fields[3];
    const contractEnd = employee.fields[4];

    const employeeRule = contractEnd?.condition?.rules[0];
    expect(employeeRule?.fieldId).toBe(employmentType?.id);

    // All rule fieldIds inside a generated form resolve to real field ids.
    for (const form of [contact, employee]) {
      const ids = new Set(form.fields.map((field) => field.id));

      for (const field of form.fields) {
        for (const rule of field.condition?.rules ?? []) {
          expect(ids.has(rule.fieldId)).toBe(true);
        }
      }
    }
  });
});
