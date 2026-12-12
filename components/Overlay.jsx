'use client';
import { useEffect, useRef } from 'react';
import { IkonTutup } from './Ikon';

// Dialog modal: klik latar atau tombol X menutup; Escape ditangani StarterPack.
export default function Overlay({ buka, onTutup, labelId, dialogStyle, dialogClass = '', children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (buka) ref.current?.querySelector('input:not([type=hidden]),button:not(.tutup)')?.focus();
  }, [buka]);
  return (
    <div ref={ref} className={`overlay${buka ? ' buka' : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelId}
      onClick={(e) => { if (e.target === e.currentTarget) onTutup(); }}>
      <div className={`dialog ${dialogClass}`.trim()} style={dialogStyle}>
        <button className="tutup" type="button" aria-label="Tutup" onClick={onTutup}><IkonTutup /></button>
        {children}
      </div>
    </div>
  );
}

/** nama.tld dengan bagian TLD diredupkan. */
export function NamaDomain({ d }) {
  const i = d.indexOf('.');
  return <span className="dn">{d.slice(0, i)}<i>{d.slice(i)}</i></span>;
}
