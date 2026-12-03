 import type {
    ConditionalConfig,
    ConditionalRule,
    ConditionOperator,
    } from '../../features/form-builder/logic/conditionalTypes';
    
    import type {
    FormField,
    JsonValue,
    } from '../../features/form-builder/types/field';
    
    interface ConditionalEditorProps {
    fieldId: string;
    fields: FormField[];
    value?: ConditionalConfig;
    onChange: (config: ConditionalConfig | undefined) => void;
    }
    
    const operators: {
    value: ConditionOperator;
    label: string;
    requiresValue: boolean;
    }[] = [
    { value: 'equals', label: 'يساوي', requiresValue: true },
    { value: 'notEquals', label: 'لا يساوي', requiresValue: true },
    { value: 'contains', label: 'يحتوي على', requiresValue: true },
    { value: 'isEmpty', label: 'فارغ', requiresValue: false },
    { value: 'isNotEmpty', label: 'غير فارغ', requiresValue: false },
    ];
    
    const createEmptyRule = (): ConditionalRule => ({
    fieldId: '',
    operator: 'equals',
    value: '',
    });
    
    export function ConditionalEditor({
    fieldId,
    fields,
    value,
    onChange,
    }: ConditionalEditorProps) {
    const config: ConditionalConfig = value ?? {
    action: 'show',
    match: 'all',
    rules: [],
    };
    
    const availableFields = fields.filter(
    (field) => field.id !== fieldId,
    );
    
    const updateConfig = (
    updates: Partial<ConditionalConfig>,
    ) => {
    onChange({
    ...config,
    ...updates,
    });
    };
    
    const updateRule = (
    index: number,
    updates: Partial<ConditionalRule>,
    ) => {
    const rules = config.rules.map((rule, ruleIndex) =>
    ruleIndex === index
    ? { ...rule, ...updates }
    : rule,
    );
    
    updateConfig({ rules });
    
    };
    
    const addRule = () => {
    updateConfig({
    rules: [...config.rules, createEmptyRule()],
    });
    };
    
    const removeRule = (index: number) => {
    const rules = config.rules.filter(
    (_, ruleIndex) => ruleIndex !== index,
    );
    
    if (rules.length === 0) {
      onChange(undefined);
      return;
    }
    
    updateConfig({ rules });
    
    };
    
    const updateRuleValue = (
    index: number,
    rawValue: string,
    ) => {
    updateRule(index, {
    value: rawValue as JsonValue,
    });
    };
    
    return (
    <section className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/50 p-4">
    <div className="flex items-center justify-between">
    <div>
    <h3 className="font-semibold text-white">
    الشروط المنطقية
    </h3>
    
          <p className="mt-1 text-xs text-slate-400">
            تحكمي بظهور هذا الحقل حسب إجابات المستخدم.
          </p>
        </div>
    
        {config.rules.length > 0 && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-xs text-red-400 hover:text-red-300"
          >
            إزالة الشروط
          </button>
        )}
      </div>
    
      <div>
        <label className="mb-1 block text-sm text-slate-300">
          الإجراء
        </label>
    
        <select
          value={config.action}
          onChange={(event) =>
            updateConfig({
              action: event.target.value as 'show' | 'hide',
            })
          }
          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
        >
          <option value="show">
            إظهار الحقل عند تحقق الشروط
          </option>
    
          <option value="hide">
            إخفاء الحقل عند تحقق الشروط
          </option>
        </select>
      </div>
    
      {config.rules.length > 1 && (
        <div>
          <label className="mb-1 block text-sm text-slate-300">
            طريقة مطابقة الشروط
          </label>
    
          <select
            value={config.match}
            onChange={(event) =>
              updateConfig({
                match: event.target.value as 'all' | 'any',
              })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
          >
            <option value="all">
              AND - يجب تحقق جميع الشروط
            </option>
    
            <option value="any">
              OR - يكفي تحقق شرط واحد
            </option>
          </select>
        </div>
      )}
    
      <div className="space-y-3">
        {config.rules.map((rule, index) => {
          const selectedOperator = operators.find(
            (item) => item.value === rule.operator,
          );
     return (
            <div
              key={`${fieldId}-${index}`}
              className="space-y-3 rounded-lg border border-slate-700 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">
                  الشرط {index + 1}
                </span>
    
                <button
                  type="button"
                  onClick={() => removeRule(index)}
                  className="text-sm text-red-400 hover:text-red-300"
                >
                  حذف
                </button>
              </div>
    
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  الحقل المصدر
                </label>
    
                <select
                  value={rule.fieldId}
                  onChange={(event) =>
                    updateRule(index, {
                      fieldId: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                >
                  <option value="">اختر الحقل</option>
    
                  {availableFields.map((field) => (
                    <option
                      key={field.id}
                      value={field.id}
                    >
                      {field.label}
                    </option>
                  ))}
                </select>
              </div>
    
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  العملية
                </label>
    
                <select
                  value={rule.operator}
                  onChange={(event) =>
                    updateRule(index, {
                      operator: event.target.value as ConditionOperator,
                      value: undefined,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                >
                  {operators.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
    
              {selectedOperator?.requiresValue && (
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    القيمة المطلوبة
                  </label>
    
                  <input
                    type="text"
                    value={
                      typeof rule.value === 'string' ||
                      typeof rule.value === 'number'
                        ? String(rule.value)
                        : ''
                    }
                    onChange={(event) =>
                      updateRuleValue(index, event.target.value)
                    }
                    placeholder="اكتبي القيمة..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    
      <button
        type="button"
        onClick={addRule}
        disabled={availableFields.length === 0}
        className="w-full rounded-lg border border-dashed border-blue-500 px-3 py-2 text-sm text-blue-400 transition hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-40"
      >
        + إضافة شرط
      </button>
    </section>
    
    );
    }