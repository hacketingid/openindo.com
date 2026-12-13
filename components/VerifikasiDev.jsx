'use client';
import { useEffect, useState } from 'react';
import Verifikasi from './Verifikasi';

// Profil @user: GitHub pasti terverifikasi (masuk lewat pull request), Google dicek dari akun pemilik kode ajakan.
export default function VerifikasiDev({ kode }) {
  const [google, setGoogle] = useState(false);
  useEffect(() => {
    if (!kode) return;
    fetch(`/api/pack/vol-1/profile/${encodeURIComponent(kode)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setGoogle(!!d?.google))
      .catch(() => {});
  }, [kode]);
  return <Verifikasi google={google} github />;
}
