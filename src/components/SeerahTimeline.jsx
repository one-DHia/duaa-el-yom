import React, { useState } from 'react';
import { Calendar, MapPin, BookOpen, Sparkles } from 'lucide-react';
import { SEERAH_PERIODS, SEERAH_MUHAMMAD_STAGES } from '../data/seerahMuhammad';

export default function SeerahTimeline({ lang = 'fr', dua }) {
  const [period, setPeriod] = useState('all');
  const ar = lang === 'ar';
  const en = lang === 'en';
  const suffix = ar ? 'Ar' : en ? 'En' : 'Fr';

  const stages =
    period === 'all'
      ? SEERAH_MUHAMMAD_STAGES
      : SEERAH_MUHAMMAD_STAGES.filter((s) => s.period === period);

  return (
    <div className="seerah-wrap">
      {/* Period Filter Pills */}
      <div className="seerah-filters" role="tablist" aria-label={ar ? 'مراحل السيرة' : en ? 'Seerah periods' : 'Périodes de la Sira'}>
        {SEERAH_PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={period === p.id}
            className={`seerah-pill ${period === p.id ? 'active' : ''}`}
            onClick={() => setPeriod(p.id)}
          >
            {ar ? p.ar : en ? p.en : p.fr}
          </button>
        ))}
      </div>

      {/* Chronological Timeline */}
      <div className="seerah-timeline">
        {stages.map((stage) => (
          <article key={stage.id} className="seerah-stage">
            <div className="seerah-dot" aria-hidden="true">
              {stage.id}
            </div>
            <div className="seerah-card">
              <div className="seerah-meta">
                <span className="seerah-tag">
                  <Calendar size={12} aria-hidden="true" />
                  {stage[`year${suffix}`]}
                </span>
                <span className="seerah-tag">
                  <MapPin size={12} aria-hidden="true" />
                  {stage[`place${suffix}`]}
                </span>
              </div>

              <h3 className="seerah-title">{stage[`title${suffix}`]}</h3>
              <p className="seerah-body">{stage[`body${suffix}`]}</p>

              <div className="seerah-lesson">
                <Sparkles size={13} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{stage[`lesson${suffix}`]}</span>
              </div>

              <div className="seerah-ref">
                <BookOpen size={12} aria-hidden="true" />
                <span>{ar ? stage.refLabel.replace('Coran', 'القرآن') : stage.refLabel}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Prophet's Quranic Duaa */}
      {dua && (
        <div className="seerah-duaa">
          <div className="seerah-duaa-label">
            {ar ? 'دعاء النبي ﷺ في القرآن' : en ? 'Quranic Supplication of the Prophet ﷺ' : 'Invocation coranique du Prophète ﷺ'}
          </div>
          <div className="seerah-duaa-ar" dir="rtl" lang="ar">
            {dua.arabic}
          </div>
          {!ar && (
            <p className="seerah-duaa-tr">« {en ? dua.english : dua.french} »</p>
          )}
          <small>{ar ? dua.ref.replace('Coran', 'القرآن') : dua.ref}</small>
        </div>
      )}
    </div>
  );
}
