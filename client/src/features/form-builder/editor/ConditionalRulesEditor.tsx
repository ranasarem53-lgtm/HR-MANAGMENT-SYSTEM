 import type {
    ConditionalConfig,
    ConditionalRule,
    ConditionOperator,
  } from '../logic/conditionalTypes';
  
  type AvailableField = {
    id: string;
    name: string;
    label: string;
  };
  
  type Props = {
    condition?: ConditionalConfig;
    otherFields: AvailableField[];
    onChange: (condition: ConditionalConfig | undefined) => void;
  };
  
  const operators: {
    value: ConditionOperator;
    label: string;
  }[] = [
    { value: 'equals', label: 'يساوي' },
    { value: 'notEquals', label: 'لا يساوي' },
    { value: 'contains', label: 'يحتوي على' },
    { value: 'isEmpty', label: 'فارغ' },
    { value: 'isNotEmpty', label: 'غير فارغ' },
  ];
  
  export function ConditionalRulesEditor({
    condition,
    otherFields,
    onChange,
  }: Props) {
    const updateCondition = (
      patch: Partial<ConditionalConfig>,
    ) => {
      onChange({
        action: condition?.action ?? 'show',
        match: condition?.match ?? 'all',
        rules: condition?.rules ?? [],
        ...patch,
      });
    };
  
    const updateRule = (
      index: number,
      patch: Partial<ConditionalRule>,
    ) => {
      const rules = [...(condition?.rules ?? [])];
  
      rules[index] = {
        ...rules[index],
        ...patch,
      };
  
      updateCondition({ rules });
    };
  
    const addRule = () => {
      const firstField = otherFields[0];
  
      if (!firstField) return;
  
      updateCondition({
        rules: [
          ...(condition?.rules ?? []),
          {
            fieldId: firstField.id,
            operator: 'equals',
            value: '',
          },
        ],
      });
    };
  
    return (
      <section className="conditional-editor">
        <hr />
  
        <h3>Conditional Logic</h3>
  
        {otherFields.length === 0 ? (
          <p>
            أضيفي حقلاً آخر أولاً حتى تتمكني من إنشاء شرط.
          </p>
        ) : (
          <>
            <label>
              تنفيذ الإجراء:
              <select
                value={condition?.action ?? 'show'}
                onChange={(event) =>
                  updateCondition({
                    action: event.target.value as 'show' | 'hide',
                  })
                }
              >
                <option value="show">إظهار هذا الحقل</option>
                <option value="hide">إخفاء هذا الحقل</option>
              </select>
            </label>
  
            <label>
              مطابقة الشروط:
              <select
                value={condition?.match ?? 'all'}
                onChange={(event) =>
                  updateCondition({
                    match: event.target.value as 'all' | 'any',
                  })
                }
              >
                <option value="all">كل الشروط</option>
                <option value="any">أي شرط</option>
              </select>
            </label>
  
            {(condition?.rules ?? []).map((rule, index) => (
              <div key={`${index}-${rule.fieldId}`}>
                <label>
                  الحقل:
                  <select
                    value={rule.fieldId}
                    onChange={(event) =>
                      updateRule(index, {
                        fieldId: event.target.value,
                      })
                    }
                  >
                    {otherFields.map((field) => (
                      <option key={field.id} value={field.id}>
                        {field.label || field.name}
                      </option>
                    ))}
                  </select>
                </label>
  
                <label>
                  الشرط:
                  <select
                    value={rule.operator}
                    onChange={(event) =>
                      updateRule(index, {
                        operator: event.target.value as ConditionOperator,
                      })
                    }
                  >
                    {operators.map((operator) => (
                      <option
                        key={operator.value}
                        value={operator.value}
                      >
                        {operator.label}
                      </option>
                    ))}
                  </select>
                </label>
   {!['isEmpty', 'isNotEmpty'].includes(rule.operator) && (
                  <label>
                    القيمة:
                    <input
                      value={String(rule.value ?? '')}
                      onChange={(event) =>
                        updateRule(index, {
                          value: event.target.value,
                        })
                      }
                    />
                  </label>
                )}
  
                <button
                  type="button"
                  onClick={() => {
                    const rules = (condition?.rules ?? []).filter(
                      (_, ruleIndex) => ruleIndex !== index,
                    );
  
                    if (rules.length === 0) {
                      onChange(undefined);
                    } else {
                      updateCondition({ rules });
                    }
                  }}
                >
                  حذف الشرط
                </button>
              </div>
            ))}
  
            <button type="button" onClick={addRule}>
              + إضافة شرط
            </button>
  
            {condition && (
              <button
                type="button"
                onClick={() => onChange(undefined)}
              >
                إزالة جميع الشروط
              </button>
            )}
          </>
        )}
      </section>
    );
  }