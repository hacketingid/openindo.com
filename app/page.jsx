import { LogoSymbol } from '@/components/Logo';
import { IkonPanah } from '@/components/Ikon';
import StarterPack from '@/components/StarterPack';

const FAQ = [
  ['Apa itu Starter Pack?', 'Kumpulan perk dari produk lokal buat orang yang lagi mulai bikin sesuatu. Tiap edisi (Vol) isinya bisa beda.'],
  ['Akunnya pakai apa?', 'Akun OpenIndo. Masuk dengan Google atau akun indo.domains yang sudah ada; dua-duanya akun yang sama. Domain yang kamu klaim muncul di dashboard indo.domains.'],
  ['3 domain gratis itu dibagi semua orang?', 'Bukan. Tiap akun dapat jatah 3 domain gratis sendiri. Jatahmu bisa bertambah lewat ajakan dan kontribusi.'],
  ['Perk domain beneran gratis?', 'Ya, tahun pertama tanpa isi saldo dan tanpa kartu. Perpanjangan tahun berikutnya berbayar, dan kamu bebas tidak memperpanjang.'],
  ['Nama domain apa yang tidak bisa?', 'Nama 1 sampai 2 huruf termasuk nama premium. Untuk .my.id minimal 5 huruf. Nama yang meniru merek orang lain, phishing, atau judi online ditolak atau ditangguhkan.'],
  ['Sampai kapan?', 'Pack ini tutup 13 Desember 2026 pukul 22.45 WIB. Jatah domain yang belum dipakai sampai jam itu hangus. Kuota domain gratis juga terbatas, jadi bisa habis lebih dulu.'],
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
            <summary>Mau produkmu ada di Starter Pack?<IkonPanah /></summary>
            <p>Slot partner terbuka untuk produk yang berguna bagi developer dan pembuat di Indonesia. Kirim nama produk dan perk yang mau kamu kasih ke <a href="mailto:halo@openindo.com?subject=Slot%20partner%20Starter%20Pack%20OpenIndo">halo@openindo.com</a>, kami balas dengan detail slotnya.</p>
          </details>
        </section>
      </StarterPack>
    </>
  );
}
