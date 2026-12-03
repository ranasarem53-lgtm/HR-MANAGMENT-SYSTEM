import { useState } from 'react';

import { HRLayout } from './features/hr/layout/HRLayout';
import { DashboardPage } from './features/hr/pages/DashboardPage';
import { EmployeesPage } from './features/hr/pages/EmployeesPage';
import { DepartmentsPage } from './features/hr/pages/DepartmentsPage';
import { AttendancePage } from './features/hr/pages/AttendancePage';
import { LeaveRequestsPage } from './features/hr/pages/LeaveRequestsPage';
import SettingsPage from './features/hr/pages/SettingsPage';

import { useAuth } from './features/hr/auth/AuthContext';
import { LoginPage } from './features/hr/pages/LoginPage';

import { AntiGravityHero } from './components/AntiGravityHero';
import { FormRenderer } from './components/FormRenderer';

import { SchemaPreview } from './features/form-builder/components/SchemaPreview';
import { ValidationStatus } from './features/form-builder/components/ValidationStatus';
import { FormBuilderPage } from './features/form-builder/pages/FormBuilderPage';

import type {
FormDefinition,
FormValues,
} from './features/form-builder/types/field';

import './portfolio.css';
import './features/hr/hr.css';

const sampleForm: FormDefinition = {
id: 'interactive-audit-form',
title: 'المشروع 1: تجربة محرك النماذج الحي (Dynamic Form Engine)',
description:
'نموذج مبني بالكامل عبر Schema مستقلة ومنفصلة عن منطق الواجهة مع التحقق المباشر.',
fields: [
{
id: 'f1',
name: 'candidateName',
type: 'text',
label: 'الاسم الكامل للمهندس',
required: true,
placeholder: 'مثال: رنا',
layout: { colSpan: 6 },
},
{
id: 'f2',
name: 'email',
type: 'email',
label: 'البريد الإلكتروني للعمل',
required: true,
placeholder: 'name@company.com',
layout: { colSpan: 6 },
},
{
id: 'f3',
name: 'targetRole',
type: 'text',
label: 'المسمى الوظيفي المستهدف',
required: true,
placeholder: 'Senior Front-End Engineer',
layout: { colSpan: 12 },
},
{
id: 'f4',
name: 'technicalNotes',
type: 'textarea',
label: 'ملاحظات معمارية حول المشروع',
placeholder: 'اكتب أي ملاحظة لتجربة حقل Textarea...',
layout: { colSpan: 12 },
},
],
};

type TabId = 'form-engine' | 'ticket-modal' | 'form-builder';

const TABS: { id: TabId; label: string }[] = [
{ id: 'form-engine', label: 'Form Engine Demo' },
{ id: 'ticket-modal', label: 'Ticket Modal Preview' },
{ id: 'form-builder', label: 'Dynamic Form Builder' },
];

const HR_PAGES: Record<string, () => React.JSX.Element | null> = {
dashboard: DashboardPage,
employees: EmployeesPage,
departments: DepartmentsPage,
attendance: AttendancePage,
leaves: LeaveRequestsPage,
settings: SettingsPage,
};

function HRFormBuilderPage() {
return (
<div className="hr-page" dir="ltr">
<FormBuilderPage />
</div>
);
}

HR_PAGES['form-builder'] = HRFormBuilderPage;

void LegacyPortfolioApp;

export default function App() {
const { isAuthenticated } = useAuth();

const [page, setPage] = useState('dashboard');

if (!isAuthenticated) {
return <LoginPage />;
}

const Page = HR_PAGES[page] ?? DashboardPage;

return (
<HRLayout active={page} onNavigate={setPage}>
<Page />
</HRLayout>
);
}

export function LegacyPortfolioApp() {
const [activeTab, setActiveTab] = useState<TabId>('form-engine');

const [formState, setFormState] = useState<{
values: FormValues;
errors: Record<string, string>;
}>({
values: {},
errors: {},
});

const handleFormSubmit = (data: FormValues) => {
alert(
'تم التحقق واستلام البيانات بنجاح من المحرك المعماري!\n\n' +
JSON.stringify(data, null, 2),
);

console.log('Form Submitted Data:', data);

};

return (
<div className="pf-app">
<header className="pf-nav">
<nav className="pf-nav-inner" aria-label="Main navigation">
<a href="#" className="pf-logo">
<span className="pf-logo-mark">◆</span>
<span>Frontend Portfolio</span>
</a>

      <div className="pf-nav-links">
        <a href="#hero">Hero</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </div>

      <a href="#contact" className="pf-nav-cta">
        Hire Me
      </a>
    </nav>
  </header>

  <main className="pf-main">
    <section id="hero" style={{ marginBottom: '2.5rem' }}>
      <AntiGravityHero />
    </section>
<section id="projects">
      <div className="pf-tabs" role="tablist" aria-label="Project demos">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className="pf-tab"
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'form-engine' && (
        <div
          id="panel-form-engine"
          role="tabpanel"
          aria-labelledby="tab-form-engine"
        >
          <div className="pf-section" dir="rtl">
            <h2 className="pf-section-title">Form Engine Demo</h2>

            <p className="pf-section-sub">
              محرك نماذج مبني على Schema مستقلة (Zod) مع تحقق حي منفصل عن
              منطق الواجهة.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <FormRenderer
                form={sampleForm}
                onSubmit={handleFormSubmit}
                onStateChange={setFormState}
              />

              <SchemaPreview form={sampleForm} />
            </div>
          </div>

          <div className="pf-section">
            <h2 className="pf-section-title">Validation Status</h2>

            <p className="pf-section-sub">
              حالة التحقق الحية مستخرجة من نفس الـ Schema بدون تكرار منطق.
            </p>

            <ValidationStatus
              form={sampleForm}
              values={formState.values}
              errors={formState.errors}
            />
          </div>
        </div>
      )}

      {activeTab === 'ticket-modal' && (
        <div
          id="panel-ticket-modal"
          role="tabpanel"
          aria-labelledby="tab-ticket-modal"
        >
          <div className="pf-section">
            <h2 className="pf-section-title">Ticket Modal Preview</h2>

            <p className="pf-section-sub">
              قسم مؤقت لمكوّن TicketDrawModal قيد التطوير.
            </p>

            <div className="pf-placeholder">
              <span className="pf-placeholder-icon">🎟</span>
              <strong>TicketDrawModal</strong>
              <span>
                Placeholder — سيتم استبدال هذا المكوّن بالنسخة النهائية
                قريباً.
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'form-builder' && (
        <div
          id="panel-form-builder"
          role="tabpanel"
          aria-labelledby="tab-form-builder"
        >
          <FormBuilderPage />
        </div>
      )}
    </section>
  </main>

  <footer className="pf-footer">
    © {new Date().getFullYear()} — Portfolio built with React, TypeScript
    &amp; Zod.
  </footer>
</div>

);
}
