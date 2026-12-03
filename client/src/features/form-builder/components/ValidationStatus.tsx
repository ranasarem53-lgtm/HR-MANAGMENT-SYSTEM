import type {
  FormDefinition,
  FormValues,
  } from '../types/field';
  
  interface ValidationStatusProps {
  form: FormDefinition;
  values: FormValues;
  errors: Record<string, string | undefined>;
  }
  
  export function ValidationStatus({
  form,
  values,
  errors,
  }: ValidationStatusProps) {
  const fields = form.fields;
  
  const requiredFields = fields.filter(
  (field) => field.required === true,
  );
  
  const fieldsToCheck =
  requiredFields.length > 0 ? requiredFields : fields;
  
  const isFieldFilled = (
  field: (typeof fields)[number],
  ): boolean => {
  const key = field.name || field.id;
  const value = values[key];
  
  if (field.type === 'checkbox') {
    return (
      value === true ||
      value === 'yes' ||
      value === 'on'
    );
  }
  
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  
  if (typeof value === 'boolean') {
    return value;
  }
  
  if (value === undefined || value === null) {
    return false;
  }
  
  return String(value).trim().length > 0;
  
  };
  
  const filledCount = fieldsToCheck.filter(
  isFieldFilled,
  ).length;
  
  const totalCount = fieldsToCheck.length;
  
  const percentage =
  totalCount === 0
  ? 100
  : Math.round((filledCount / totalCount) * 100);
  
  const errorEntries = Object.entries(errors).filter(
  ([, message]) => Boolean(message),
  );
  
  return (
  <section className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
  <div className="mb-3 flex items-center justify-between">
  <h3 className="text-sm font-semibold text-gray-800">
  حالة النموذج
  </h3>
  
      <span className="text-sm font-medium text-gray-600">
        {percentage}%
      </span>
    </div>
  
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
      <div
        className="h-full rounded-full bg-blue-600 transition-all duration-300"
        style={{ width:`${percentage}% `}}
      />
    </div>
  
    <p className="mt-2 text-xs text-gray-500">
      تم تعبئة {filledCount} من {totalCount} حقول.
    </p>
  
    {errorEntries.length > 0 && (
      <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
        <h4 className="mb-2 text-sm font-semibold text-red-700">
          يوجد أخطاء في النموذج
        </h4>
  
        <ul className="list-inside list-disc space-y-1">
          {errorEntries.map(([key, message]) => (
            <li key={key} className="text-sm text-red-600">
              {message}
            </li>
          ))}
        </ul>
      </div>
    )}
  
    {errorEntries.length === 0 && percentage === 100 && (
      <p className="mt-3 text-sm font-medium text-green-600">
        النموذج مكتمل.
      </p>
    )}
  </section>
  
  );
  }