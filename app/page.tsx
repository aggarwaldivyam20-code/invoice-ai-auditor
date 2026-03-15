'use client';

import { FormEvent, useState } from 'react';

type AuditResult = {
  vendorName: string;
  invoiceNumber: string;
  invoiceDate: string;
  totalAmount: string;
  ocrText?: string;
};

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AuditResult | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please upload a PDF invoice first.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('invoice', file);

      const response = await fetch('/api/audit', {
        method: 'POST',
        body: formData
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to audit invoice.');
      }

      setResult(payload.data as AuditResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <h1>AI Invoice Auditor</h1>
      <form onSubmit={onSubmit} className="uploadForm">
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Auditing...' : 'Upload & Audit'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <section className="dashboard">
          <h2>Dashboard</h2>
          <div className="card"><strong>Vendor</strong><span>{result.vendorName || 'N/A'}</span></div>
          <div className="card"><strong>Invoice Number</strong><span>{result.invoiceNumber || 'N/A'}</span></div>
          <div className="card"><strong>Total Amount</strong><span>{result.totalAmount || 'N/A'}</span></div>
          <div className="card"><strong>Invoice Date</strong><span>{result.invoiceDate || 'N/A'}</span></div>
        </section>
      )}
    </main>
  );
}
