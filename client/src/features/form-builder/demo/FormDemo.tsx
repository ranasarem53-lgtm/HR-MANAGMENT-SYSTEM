import { useState } from 'react';
import { sampleForm } from '../fixtures/sampleForm';
import type { FormValues } from '../types/field';
import { FormBuilder } from '../ui/FormBuilder';
import './formDemo.css';

export function FormDemo() {
  const [submitted, setSubmitted] = useState<FormValues | null>(null);

  return (
    <main className="fd-page">
      <h1>{sampleForm.title}</h1>
      <FormBuilder definition={sampleForm} onValid={setSubmitted} />
      {submitted !== null && (
        <section>
          <h2>Valid values</h2>
          <pre>{JSON.stringify(submitted, null, 2)}</pre>
        </section>
      )}
    </main>
  );
}