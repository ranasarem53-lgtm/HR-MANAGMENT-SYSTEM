# form-builder (web)

محرر نماذج بيجي مبني على React + TypeScript + Vite مع تحقق بصيغة Zod.
تضيف حقولًا (text و email و number و textarea و select و checkbox)، تعدّل
خصائصها، تعاين النموذج الحي، وتصدّر/تستورد تعريف النموذج كملف JSON.
المسودة تُحفظ تلقائيًا في localStorage. اتجاه المعاينة (LTR/RTL) حالة
واجهة في المحرر فقط ولا يُخزَّن في الملف.

## الأوامر

تنفَّذ من هذا المجلد (form-builder/web):

| الأمر        | ما يفعله                                            |
| ------------ | --------------------------------------------------- |
| npm run dev  | يشغّل خادم التطوير Vite مع HMR.                     |
| npm run build| فحص الأنواع بـ tsc ثم بناء الإنتاج في dist/.        |
| npm test     | تشغيل كل الاختبارات مرة واحدة بـ vitest.            |
| npm run lint | فحص الكود بـ eslint على المشروع كله.                |

## خريطة المجلدات داخل features/form-builder

```
web/
  index.html                       نقطة دخول الصفحة، يشير إلى public/favicon.svg
  public/                          ملفات ساكنة تُخدم كما هي (favicon.svg)
  src/main.tsx                     جذر React، يركّب App ويستورد index.css
  src/App.tsx                      يعرض FormEditor بالعينة fixtures/sampleForm
  src/index.css                    أنماط أساسية عالمية بسيطة (ثيم فاتح)
  src/features/form-builder/
    types/field.ts                 أنواع البيانات: FieldType و FieldDefinition
                                   (اتحاد مميز على type) و FormDefinition
                                   (schemaVersion: 1)
    registry/fieldRegistry.ts      سجل لكل FieldType: label و createDefaults
    factories/createField.ts       مصنع يبني تعريف حقل مكتوب النوع من FieldType
    utils/                         مساعدات صغيرة: getFieldKey، getDefaultValues،
                                   parseNumberInput
    validation/                    buildFieldSchema و buildFormSchema: اشتقاق
                                   مخططات Zod من التعريفات للتحقق عند التشغيل
    state/                         حالة النموذج وقت التشغيل: formReducer و
                                   useFormState و createInitialState
    ui/                            عرض النموذج للزائر: FormBuilder، FieldMeta،
                                   SelectField، fields/NumberInput
    editor/                        واجهة البناء: FormEditor (ثلاثة أعمدة)،
                                   FieldList مع سحب وإفلات (dnd-kit)،
                                   AddFieldBar، FieldPropertiesPanel،
                                   SelectOptionsEditor، FormFileControls
                                   (تصدير/استيراد JSON)، useFormEditor،
                                   formDefinitionReducer، وأنماط formEditor.css
    persistence/                   serializeForm/parseForm (JSON)، draftStorage
                                   (مسودة localStorage بالمفتاح
                                   form-builder:draft:v1)، formSchema (Zod)
    fixtures/sampleForm.ts         النموذج العيني المعروض أول مرة
    demo/FormDemo.tsx              محفوظ للمرجع؛ غير معروض
    index.ts                       الصادرات العامة للميزة
```

## صيغة ملف الحفظ (schemaVersion 1)

التصدير والاستيراد والمسودة في localStorage تستخدم نفس الشكل. الحقول
الإلزامية للنموذج: id و title و fields و createdAt و updatedAt و
schemaVersion (يجب أن يساوي 1). الحقول الإلزامية للحقل: id و label و type،
وشكل select يتطلب options (قائمة بقيم غير فارغة غير مكررة، وقيمة الإدخال
label إلزامية). كل الأنواع الستة: text و email و number و textarea و
select و checkbox. المخطط صارم: أي خاصية غير معروفة تُرفض، والسلاسل
الزمنية نصوص غير فارغة دون فرض تنسيق ISO، والحقول لا تقبل ids أو مفاتيح
أو قيم select مكررة (انظر formSchema.ts). مثال صغير صالح:

```json
{
  "id": "form-1",
  "title": "نموذج التواصل",
  "fields": [
    {
      "id": "f-name",
      "type": "text",
      "label": "الاسم الكامل",
      "name": "fullName",
      "required": true,
      "minLength": 2,
      "maxLength": 40
    },
    {
      "id": "f-topic",
      "type": "select",
      "label": "الموضوع",
      "options": [
        { "value": "support", "label": "الدعم" },
        { "value": "sales", "label": "المبيعات" }
      ]
    }
  ],
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "schemaVersion": 1
}
```

هذا المثال تحقق فعليًا بـ parseForm في سكربت مؤقت ثم حُذف السكربت:
كانت النتيجة { ok: true } والحقول مطابقة للمخطط.

التحقق يعيش في persistence/formSchema.ts بـ Zod. parseForm لا يرمي أبدًا:
يرجع { ok: false, errors } برسائل مقروءة عند الفشل.

## كيف أضيف نوع حقل جديد

اتبع الملفات الفعلية بهذا الترتيب (كل خطوة تكسر الترجمة عمدًا في المواضع
التي فيها فحص never حتى تغلقها):

1. types/field.ts — أضف الحرف الجديد إلى union الـ FieldType، وعرف واجهة
   المتغير الجديد (يمتد BaseField)، ثم أضفه إلى union الـ FieldDefinition.
2. registry/fieldRegistry.ts — أضف مدخلًا واحدًا: type و label مقروء و
   createDefaults يعيد الافتراضات الخاصة بالنوع. السجل مكتوب لكل مفتاح،
   فنقص المدخل يكسر الترجمة.
3. factories/createField.ts — أضف النوع إلى NAME_FRAGMENTS لاشتقاق اللاحقة
   الافتراضية للاسم؛ createField يسحب label والافتراضات من السجل تلقائيًا.
4. utils/getDefaultValues.ts — أضف حالة النوع في defaultValueFor (مثال:
   '' للحقول النصية، false للـ checkbox، undefined للـ number). المفتاح
   يعتمد type هنا مباشرة، فالنقص يكسر الترجمة.
5. validation/buildFieldSchema.ts — أضف حالة النوع في switch الـ
   buildFieldSchema لبناء مخطط Zod لقيم التشغيل. الـ default فيه فحص
   never، فالنقص يكسر الترجمة.
6. persistence/formSchema.ts — أضف مخطط المتغير الجديد إلى
   z.discriminatedUnion('type', ...) ليقبله التصدير والاستيراد والمسودة.
7. ui/ — اربط العرض: أضف حالة النوع في ControlForField داخل
   FormBuilder.tsx (ومكون مستقل إذا كان معقدًا مثل fields/NumberInput.tsx).
   المفتاح يعتمد type هنا مباشرة فالنقص يكسر الترجمة.
8. editor/ — أضف النوع إلى TYPES في FormEditor.tsx فيلتقطه شريط الإضافة
   والقائمة من السجل، وأضف تحكم خصائصه في FieldPropertiesPanel
   (و SelectOptionsEditor إذا كان النوع select-like).
9. الاختبارات — اختبارات وحدة بجانب كل ملف عُدّل (validation و persistence
   و ui و editor) واختبار محرر يغطي الإضافة والتعديل والمعاينة للنوع الجديد.

## حدود معروفة

- الحفظ في localStorage فقط (مسودة واحدة بالمفتاح form-builder:draft:v1).
- لا Backend بعد؛ التصدير والاستيراد ملفات JSON فقط.
- اتجاه RTL خاص بالمعاينة في المحرر فقط (حالة واجهة) ولا يُحفظ في الملف
  ولا يدخل التعريف.
