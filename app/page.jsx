import { LogoSymbol } from '@/components/Logo';
import { IkonPanah } from '@/components/Ikon';
import StarterPack from '@/components/StarterPack';

const FAQ = [
  ['Apa itu Starter Pack?', 'Kumpulan perk dari produk lokal buat orang yang lagi mulai bikin sesuatu. Tiap edisi (Vol) isinya bisa beda.'],
  ['Akunnya pakai apa?', 'Akun OpenIndo. Masuk dengan Google atau akun indo.domains yang sudah ada; dua-duanya akun yang sama. Domain yang kamu klaim muncul di dashboard indo.domains.'],
  ['Perk domain beneran gratis?', 'Ya, tahun pertama tanpa isi saldo dan tanpa kartu. Perpanjangan tahun berikutnya berbayar, dan kamu bebas tidak memperpanjang.'],
  ['Nama domain apa yang tidak bisa?', 'Nama 1 sampai 2 huruf termasuk nama premium. Untuk .my.id minimal 5 huruf. Nama yang meniru merek orang lain, phishing, atau judi online ditolak atau ditangguhkan.'],
  ['Sampai kapan?', 'Pack ini tutup 13 Desember 2026 pukul 23.00 WIB. Jatah domain yang belum dipakai sampai jam itu hangus. Kuota domain gratis juga terbatas, jadi bisa habis lebih dulu.'],
];

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <StarterPack>
        <section className="faq">
          <h2>Tanya jawab</h2>
          {FAQ.map(([t, j]) => (
            <details key={t}><summary>{t}<IkonPanah /></summary><p>{j}</p></details>
          ))}
          <details>
            <summary>Mau ikut naruh perk?<IkonPanah /></summary>
            <p>Kabari kami di <a href="mailto:halo@openindo.com">halo@openindo.com</a>, sebut nama produk dan perk yang mau kamu kasih.</p>
          </details>
        </section>
      </StarterPack>
    </>
  );
}
