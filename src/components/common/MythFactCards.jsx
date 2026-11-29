import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ToothMascot } from './ToothMascot';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCw,
  Lightbulb,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export const mockMyths = [
  {
    id: 'myth-1',
    category: 'Brushing Technique',
    myth: 'Brushing harder with a firm brush cleans teeth better.',
    fact: 'Hard brushing wears away protective enamel and causes permanent gum recession. A soft-bristled brush with gentle 45° circular strokes cleans superiorly without abrasive damage.',
    clinicalDetail: 'Enamel demineralization and cervical abfraction notches are frequently caused by overzealous mechanical brushing.',
    citation: 'American Dental Association (ADA) Guidelines on Manual Brushing'
  },
  {
    id: 'myth-2',
    category: 'Cavities & Nutrition',
    myth: 'Sugar is the only dietary cause of tooth decay.',
    fact: 'Acid produced by bacteria feeding on ANY fermentable carbohydrate (bread, pretzels, crackers, chips, dried fruits) demineralizes enamel below pH 5.5.',
    clinicalDetail: 'Starchy snacks lodge between teeth and slowly break down into maltose and glucose, fueling prolonged acid attacks.',
    citation: 'World Health Organization (WHO) Sugars & Dental Caries Report'
  },
  {
    id: 'myth-3',
    category: 'Pediatric Dental Care',
    myth: 'Baby teeth don’t matter much because they will fall out anyway.',
    fact: 'Primary baby teeth hold anatomical space for adult permanent teeth and guide jaw development. Severe infection in a baby tooth can permanently scar the adult tooth bud beneath the gumline.',
    clinicalDetail: 'Premature loss of primary molars often requires orthodontic space maintainers to prevent severe crowding.',
    citation: 'American Academy of Pediatric Dentistry (AAPD)'
  },
  {
    id: 'myth-4',
    category: 'Gum Health',
    myth: 'You should stop flossing immediately if your gums start bleeding.',
    fact: 'Bleeding gums are the cardinal symptom of active gingivitis caused by plaque buildup. Continuing gentle daily flossing removes the biofilm and stops the bleeding within 10 to 14 days.',
    clinicalDetail: 'Healthy gum capillaries do not bleed under physiological flossing tension.',
    citation: 'European Federation of Periodontology (EFP)'
  },
  {
    id: 'myth-5',
    category: 'Fluoride & Prevention',
    myth: 'You should vigorously rinse your mouth with water right after brushing.',
    fact: 'Rinsing immediately washes away the concentrated fluoride layer from your toothpaste. Spit out the excess foam, but do NOT rinse with water, to let fluoride strengthen enamel.',
    clinicalDetail: 'Fluoride takes at least 20–30 minutes of salivary contact to form acid-resistant Fluorapatite crystals on enamel.',
    citation: 'British Society of Paediatric Dentistry & NHS Dental Guidance'
  },
  {
    id: 'myth-6',
    category: 'Aesthetics & Anatomy',
    myth: 'Naturally healthy teeth should always be paper-white.',
    fact: 'Healthy natural teeth have a subtle ivory or off-white hue because yellowish dentin naturally shows through semi-translucent enamel. Pure paper-white teeth are usually cosmetically bleached or porcelain veneers.',
    clinicalDetail: 'Enamel thickness varies naturally between individuals and darkens with age as secondary dentin is deposited.',
    citation: 'Journal of Esthetic and Restorative Dentistry'
  }
];

export const MythFactCards = ({ title = 'Dental Myth vs. Clinical Fact', subtitle = 'Test your dental intuition! Click any card to reveal the evidence-based truth.' }) => {
  const [flippedCards, setFlippedCards] = useState({});
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Brushing Technique', 'Cavities & Nutrition', 'Pediatric Dental Care', 'Gum Health', 'Fluoride & Prevention'];

  const toggleFlip = (id) => {
    setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredMyths = mockMyths.filter(m => activeCategory === 'All' || m.category === activeCategory);

  return (
    <div style={{ margin: '2.5rem 0' }}>
      {/* Section Header */}
      <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 1.75rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(124, 58, 237, 0.1)', padding: '4px 12px', borderRadius: '20px', marginBottom: '8px' }}>
          <Sparkles size={15} color="var(--purple-primary)" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--purple-dark)' }}>Evidence-Based Dental Insights</span>
        </div>
        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, margin: '0 0 8px', color: 'var(--text-main)' }}>
          {title}
        </h2>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
          {subtitle}
        </p>
      </div>

      {/* Category Pills */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '2rem'
        }}
      >
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.82rem',
              fontWeight: activeCategory === cat ? 700 : 500,
              background: activeCategory === cat ? 'var(--teal-primary)' : 'var(--white)',
              color: activeCategory === cat ? '#ffffff' : 'var(--text-muted)',
              border: '1px solid var(--card-border)',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}
      >
        {filteredMyths.map(item => {
          const isFlipped = !!flippedCards[item.id];

          return (
            <motion.div
              key={item.id}
              className="glass-panel"
              style={{
                borderRadius: '20px',
                padding: '1.75rem',
                minHeight: 270,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                background: isFlipped
                  ? 'linear-gradient(135deg, rgba(240, 253, 250, 0.95) 0%, rgba(255, 255, 255, 0.95) 100%)'
                  : 'linear-gradient(135deg, rgba(254, 242, 242, 0.95) 0%, rgba(255, 255, 255, 0.95) 100%)',
                border: isFlipped ? '2px solid rgba(13, 148, 136, 0.35)' : '2px solid rgba(239, 68, 68, 0.25)',
                boxShadow: isFlipped ? '0 12px 30px rgba(13, 148, 136, 0.12)' : '0 12px 30px rgba(239, 68, 68, 0.08)',
                transition: 'border 0.3s, background 0.3s'
              }}
              whileHover={{ y: -4 }}
              onClick={() => toggleFlip(item.id)}
            >
              <div>
                {/* Category & Status Indicator */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span className="badge" style={{ background: isFlipped ? 'var(--teal-subtle)' : '#fee2e2', color: isFlipped ? 'var(--teal-dark)' : '#b91c1c', fontSize: '0.72rem' }}>
                    {item.category}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 700, color: isFlipped ? 'var(--teal-primary)' : '#ef4444' }}>
                    {isFlipped ? (
                      <>
                        <CheckCircle2 size={15} color="#10b981" />
                        <span style={{ color: '#065f46' }}>CLINICAL FACT</span>
                      </>
                    ) : (
                      <>
                        <XCircle size={15} color="#ef4444" />
                        <span>COMMON MYTH</span>
                      </>
                    )}
                  </span>
                </div>

                {/* Content */}
                <AnimatePresence mode="wait">
                  {isFlipped ? (
                    <motion.div
                      key="fact"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#065f46', fontWeight: 800, fontSize: '0.85rem', marginBottom: '4px' }}>
                        <Lightbulb size={16} color="#10b981" /> The Evidence-Based Truth:
                      </div>
                      <p style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.5, margin: '0 0 10px' }}>
                        {item.fact}
                      </p>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.45, margin: 0, fontStyle: 'italic' }}>
                        {item.clinicalDetail}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="myth"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#991b1b', fontWeight: 800, fontSize: '0.85rem', marginBottom: '4px' }}>
                        <HelpCircle size={16} color="#ef4444" /> The Widespread Misconception:
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.4, margin: '0 0 10px' }}>
                        "{item.myth}"
                      </h3>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                        Click anywhere to flip and see why this practice can harm your teeth.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Card Footer */}
              <div
                style={{
                  marginTop: '1.25rem',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--card-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.74rem',
                  color: 'var(--text-muted)'
                }}
              >
                <span>{item.citation}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: isFlipped ? 'var(--teal-primary)' : 'var(--purple-primary)', fontWeight: 700 }}>
                  <RotateCw size={12} /> {isFlipped ? 'Flip Back' : 'Reveal Fact'}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
