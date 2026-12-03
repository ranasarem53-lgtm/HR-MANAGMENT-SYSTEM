 import type {
    FormField,
    SelectOption,
  } from '../../types/field';
  
  import { ConditionalRulesEditor } from '../../editor/ConditionalRulesEditor';
  
  interface FieldPropertiesProps {
    field: FormField | null;
    otherFields: FormField[];
    onUpdate: (id: string, updates: Partial<FormField>) => void;
  }
  
  export function FieldProperties({
    field,
    otherFields,
    onUpdate,
  }: FieldPropertiesProps) {
    if (!field) {
      return (
        <aside className="field-properties">
          <h2>Properties</h2>
          <p>Select a field to edit its properties.</p>
        </aside>
      );
    }
  
    const currentSpan =
      field.layout?.desktop ??
      field.layout?.colSpan ??
      12;
  
    function updateSpan(value: number) {
      onUpdate(field.id, {
        layout: {
          ...field.layout,
          base: value,
          tablet: value,
          desktop: value,
          colSpan: value,
        },
      });
    }
  
    function updateOption(
      index: number,
      updates: Partial<SelectOption>,
    ) {
      if (field.type !== 'select' && field.type !== 'radio') return;
  
      const options = field.options.map((option, optionIndex) =>
        optionIndex === index
          ? { ...option, ...updates }
          : option,
      );
  
      onUpdate(field.id, { options });
    }
  
    function addOption() {
      if (field.type !== 'select' && field.type !== 'radio') return;
  
      const newOption: SelectOption = {
        label:` Option ${field.options.length + 1}`,
        value:`option_${field.options.length + 1}`,
      };
  
      onUpdate(field.id, {
        options: [...field.options, newOption],
      });
    }
  
    function removeOption(index: number) {
      if (field.type !== 'select' && field.type !== 'radio') return;
  
      onUpdate(field.id, {
        options: field.options.filter(
          (_, optionIndex) => optionIndex !== index,
        ),
      });
    }
  
    return (
      <aside className="field-properties">
        <h2>Field Properties</h2>
  
        <label>
          Label
          <input
            value={field.label}
            onChange={(event) =>
              onUpdate(field.id, { label: event.target.value })
            }
          />
        </label>
  
        <label>
          Name
          <input
            value={field.name ?? ''}
            onChange={(event) =>
              onUpdate(field.id, { name: event.target.value })
            }
          />
        </label>
  
        <label>
          Placeholder
          <input
            value={field.placeholder ?? ''}
            onChange={(event) =>
              onUpdate(field.id, { placeholder: event.target.value })
            }
          />
        </label>
  
        <label>
          Description
          <textarea
            value={field.description ?? ''}
            onChange={(event) =>
              onUpdate(field.id, { description: event.target.value })
            }
          />
        </label>
  
        <label>
          Field Span
          <select
            value={currentSpan}
            onChange={(event) =>
              updateSpan(Number(event.target.value))
            }
          >
            <option value={12}>Full width (12/12)</option>
            <option value={9}>Three quarters (9/12)</option>
            <option value={8}>Two thirds (8/12)</option>
            <option value={6}>Half width (6/12)</option>
            <option value={4}>One third (4/12)</option>
            <option value={3}>Quarter width (3/12)</option>
          </select>
        </label>
  
        <label>
          <input
            type="checkbox"
            checked={field.required ?? false}
            onChange={(event) =>
              onUpdate(field.id, { required: event.target.checked })
            }
          />
          Required
        </label>
  
        <label>
          <input
            type="checkbox"
            checked={field.readOnly ?? false}
            onChange={(event) =>
              onUpdate(field.id, { readOnly: event.target.checked })
            }
          />
          Read only
        </label>
  
        {(field.type === 'select' || field.type === 'radio') && (
          <section className="field-options">
            <hr />
            <h3>Options</h3>
   {field.options.map((option, index) => (
              <div key={`${field.id}-option-${index}`}>
                <label>
                  Option label
                  <input
                    value={option.label}
                    onChange={(event) =>
                      updateOption(index, {
                        label: event.target.value,
                      })
                    }
                  />
                </label>
  
                <label>
                  Option value
                  <input
                    value={String(option.value)}
                    onChange={(event) =>
                      updateOption(index, {
                        value: event.target.value,
                      })
                    }
                  />
                </label>
  
                <button
                  type="button"
                  onClick={() => removeOption(index)}
                >
                  Remove option
                </button>
              </div>
            ))}
  
            <button type="button" onClick={addOption}>
              + Add option
            </button>
          </section>
        )}
  
        <p>Type: {field.type}</p>
  
        <ConditionalRulesEditor
          condition={field.condition}
          otherFields={otherFields
            .filter((item) => item.id !== field.id)
            .map((item) => ({
              id: item.id,
              name: item.name ?? item.id,
              label: item.label,
            }))}
          onChange={(condition) =>
            onUpdate(field.id, { condition })
          }
        />
      </aside>
    );
  }