import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';

const languages = [
  { id: 'fr', label: 'Français', title: 'Langue', short: 'FR' },
  { id: 'ar', label: 'العربية', title: 'اللغة', short: 'عربي' },
  { id: 'en', label: 'English', title: 'Language', short: 'EN' },
];

export default function LanguagePicker({ lang, onChange }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const choices = useRef([]);
  const current = languages.findIndex(item => item.id === lang);
  const active = languages[current];

  useEffect(() => {
    if (!open) return;
    choices.current[current]?.focus({ preventScroll: true });
    const closeOutside = event => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open, current]);

  function close() {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
  }

  function navigate(event) {
    const index = choices.current.indexOf(event.target);
    const count = languages.length;
    const target = { ArrowDown: (index + 1) % count, ArrowUp: (index + count - 1) % count,
      Home: 0, End: count - 1 }[event.key];
    if (event.key === 'Escape' && open) close();
    else if (target !== undefined) {
      event.preventDefault();
      if (open) choices.current[target].focus();
      else setOpen(true);
    }
  }

  return <div className="language" ref={root} onKeyDown={navigate}>
    <button className="language-trigger" ref={trigger} aria-haspopup="menu"
      aria-label={active.title + ' · ' + active.label} aria-expanded={open}
      aria-controls={open ? 'language-options' : undefined} onClick={() => setOpen(!open)}>
      <Globe2 size={16}/><span className="language-label">{active.label}</span>
      <span className="language-code">{active.short}</span><ChevronDown size={14}/>
    </button>
    {open && <div id="language-options" role="menu" aria-label={active.title}>
      <strong>{active.title}</strong>
      {languages.map(({id, label}, i) =>
        <button key={id} role="menuitemradio" aria-checked={lang === id} tabIndex={-1}
          ref={node => { choices.current[i] = node; }}
          onClick={() => { close(); if (id !== lang) onChange(id); }}>
          <bdi lang={id}>{label}</bdi>{lang === id && <Check size={17}/>}
        </button>)}
    </div>}
  </div>;
}
