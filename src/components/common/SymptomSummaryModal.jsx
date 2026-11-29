import React, { useState } from 'react';
import { Modal } from './Modal';
import { useApp } from '../../context/AppContext';
import { Link } from 'react-router-dom';
import {
  FileText,
  Copy,
  Download,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  HelpCircle,
  Clock
} from 'lucide-react';

export const SymptomSummaryModal = ({ isOpen, onClose, symptomQuery = 'Bleeding Gums & Mild Sensitivity' }) => {
  const { addToast } = useApp();
  const [painLevel, setPainLevel] = useState('Moderate (4-6/10)');
  const [duration, setDuration] = useState('About 1-2 weeks');

  const dentistQuestions = [
    'Are these symptoms indicative of early gingivitis or deeper periodontal pockets?',
    'Do you recommend bite-wing X-rays to check for interproximal decay beneath the contacts?',
    'Would a professional ultrasonic scaling & root planing session reverse the inflammation?',
    'Should I switch to a specific therapeutic toothpaste (e.g. potassium nitrate or stannous fluoride)?',
    'What preventive routine changes should I make to protect this area over the next 6 months?'
  ];

  const generateReportText = () => {
    return `========================================================
PATIENT DENTAL VISIT SYMPTOM SUMMARY & QUESTIONS
Generated via DentiAI Platform • Date: ${new Date().toLocaleDateString()}
========================================================

PRIMARY COMPLAINT / SYMPTOMS:
- ${symptomQuery}

DURATION & SEVERITY:
- Duration: ${duration}
- Perceived Discomfort: ${painLevel}

KEY QUESTIONS TO ASK YOUR DENTIST:
${dentistQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}

WARNING SIGNS NOTED (RED FLAGS):
* Note: If experiencing sudden facial swelling, high fever, difficulty swallowing, or tooth trauma, seek 24/7 emergency care immediately.

CLINICAL DISCLAIMER:
This summary was generated with DentiAI for consultation preparation purposes only. It is not a clinical diagnosis or treatment prescription.
========================================================`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateReportText());
    addToast({ title: 'Copied to Clipboard! 📋', message: 'Symptom summary copied. Ready to share with your dentist.', type: 'success' });
  };

  const handleDownload = () => {
    const text = generateReportText();
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dental_Visit_Preparation_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Summary Downloaded! 📥', message: 'Preparation sheet saved as text file.', type: 'success' });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Dental Appointment Preparation Sheet" maxWidth={640}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
          Take this organized summary and high-yield questions to your dental checkup so you and your clinician make the most of your consultation.
        </p>

        {/* Symptoms Overview */}
        <div style={{ padding: '1rem', borderRadius: '12px', background: 'var(--teal-subtle)', border: '1px solid rgba(13, 148, 136, 0.2)' }}>
          <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--teal-dark)', marginBottom: '4px' }}>
            Primary Reported Symptoms:
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-main)', fontWeight: 600 }}>
            {symptomQuery}
          </div>
        </div>

        {/* Severity Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>Symptom Duration</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="select-field"
              style={{ fontSize: '0.85rem' }}
            >
              <option>Less than 48 hours (Acute)</option>
              <option>About 1-2 weeks</option>
              <option>Over 1 month (Chronic)</option>
              <option>Intermittent / Occasional</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>Discomfort Scale</label>
            <select
              value={painLevel}
              onChange={(e) => setPainLevel(e.target.value)}
              className="select-field"
              style={{ fontSize: '0.85rem' }}
            >
              <option>Mild Discomfort (1-3/10)</option>
              <option>Moderate (4-6/10)</option>
              <option>Severe Pain (7-9/10)</option>
              <option>Painless bleeding upon brushing</option>
            </select>
          </div>
        </div>

        {/* Questions for Dentist */}
        <div>
          <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '8px' }}>
            Tailored Questions for Your Clinician:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {dentistQuestions.map((q, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem', color: 'var(--text-main)' }}>
                <span style={{ fontWeight: 700, color: 'var(--teal-primary)' }}>{idx + 1}.</span>
                <span>{q}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Warning */}
        <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={18} color="#ef4444" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.78rem', color: '#991b1b', lineHeight: 1.4 }}>
            <strong>Urgent Alert:</strong> If you develop swelling that spreads to your eye or neck, or experience difficulty swallowing or breathing, proceed to an emergency hospital room immediately.
          </span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '0.5rem' }}>
          <button onClick={handleCopy} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            <Copy size={15} /> Copy Summary
          </button>
          <button onClick={handleDownload} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            <Download size={15} /> Download Text File
          </button>
          <Link to="/clinics" onClick={onClose} className="btn btn-purple btn-sm" style={{ flex: 1.2 }}>
            <Calendar size={15} /> Book Dental Visit
          </Link>
        </div>
      </div>
    </Modal>
  );
};
