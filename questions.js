/*
 * Bank soal — Pencernaan dan Metabolisme Protein
 * Sumber: slide kuliah Biokimia (Universitas Surabaya, 2026).
 *
 * Format:
 *   mcq   : o = [jawaban benar, salah, salah, salah]  (diacak saat permainan dimulai)
 *   tf    : a = true | false
 *   order : o = item dalam URUTAN YANG BENAR (diacak saat tampil)
 *   k     : topik  -> struktur | pencernaan | absorpsi | metabolisme
 *   x     : penjelasan yang tampil setelah jawaban dibuka
 */
window.TOPICS = {
  struktur:    { label: 'Protein & Asam Amino' },
  pencernaan:  { label: 'Pencernaan Protein' },
  absorpsi:    { label: 'Absorpsi & Transpor' },
  metabolisme: { label: 'Metabolisme Protein' }
};

window.QUESTIONS = [
  /* ───────────── PROTEIN & ASAM AMINO ───────────── */
  { t:'mcq', k:'struktur', q:'Rata-rata berapa gram protein tubuh pria 70 kg yang dibongkar dan disintesis ulang setiap hari?',
    o:['Sekitar 400 g','Sekitar 40 g','Sekitar 4 g','Sekitar 4 kg'],
    x:'Turnover protein harian pria 70 kg ± 400 g, dalam keseimbangan antara sintesis dan degradasi.' },

  { t:'tf', k:'struktur', q:'Tubuh memiliki bentuk simpanan protein, seperti glikogen pada karbohidrat dan trigliserida pada lemak.', a:false,
    x:'Tidak ada simpanan protein khusus, sehingga asupan protein harian mutlak diperlukan.' },

  { t:'mcq', k:'struktur', q:'Albumin, globulin, prolamin, glutelin, histon, protamin, dan globin termasuk kelompok…',
    o:['Protein globular','Skleroprotein','Protein terkonjugasi','Protein turunan sekunder'],
    x:'Protein sederhana terdiri dari protein globular (larut dan kompak) serta skleroprotein (serabut struktural).' },

  { t:'mcq', k:'struktur', q:'Kolagen, elastin, dan keratin adalah contoh…',
    o:['Skleroprotein','Protein globular','Lipoprotein','Metaloprotein'],
    x:'Skleroprotein: protein serabut yang umumnya tidak larut air, memberi kekuatan mekanik dan elastisitas.' },

  { t:'mcq', k:'struktur', q:'Nukleoprotein, glikoprotein, fosfoprotein, lipoprotein, dan metaloprotein termasuk…',
    o:['Protein terkonjugasi','Protein sederhana','Protein turunan primer','Protein turunan sekunder'],
    x:'Protein terkonjugasi = protein + gugus prostetik non-protein (asam nukleat, karbohidrat, lipid, logam, dsb.).' },

  { t:'mcq', k:'struktur', q:'Proteosa dan pepton merupakan…',
    o:['Protein turunan sekunder','Protein turunan primer','Skleroprotein','Protein terkonjugasi'],
    x:'Turunan sekunder = hasil pemecahan bertahap (proteosa, pepton, polipeptida, peptida sederhana). Turunan primer: protein terkoagulasi, protean, metaprotein.' },

  { t:'mcq', k:'struktur', q:'Protein terkoagulasi, protean, dan metaprotein termasuk protein turunan…',
    o:['Primer','Sekunder','Tersier','Kuarterner'],
    x:'Turunan primer terbentuk dari denaturasi ringan atau hidrolisis sangat awal oleh asam, basa, atau enzim.' },

  { t:'mcq', k:'struktur', q:'Urutan linear asam amino yang dihubungkan ikatan peptida adalah struktur protein tingkat…',
    o:['Primer','Sekunder','Tersier','Kuarterner'],
    x:'Struktur primer = urutan asam amino. Semua tingkat struktur di atasnya ditentukan oleh urutan ini.' },

  { t:'mcq', k:'struktur', q:'Ikatan hidrogen pada tulang punggung peptida yang membentuk pola lipatan berulang (α-heliks, β-sheet) menghasilkan struktur…',
    o:['Sekunder','Primer','Tersier','Kuarterner'],
    x:'Struktur sekunder: pola lipatan berulang akibat ikatan hidrogen tulang punggung peptida.' },

  { t:'order', k:'struktur', q:'Urutkan empat tingkat struktur protein dari yang paling sederhana!',
    o:['Primer: urutan asam amino','Sekunder: α-heliks dan β-sheet','Tersier: lipatan 3D menyeluruh','Kuarterner: gabungan beberapa rantai'],
    x:'Primer → sekunder → tersier → kuarterner. Kuarterner hanya ada pada protein dengan lebih dari satu rantai polipeptida.' },

  { t:'mcq', k:'struktur', q:'Struktur kuarterner protein adalah…',
    o:['Gabungan beberapa rantai polipeptida dalam satu kompleks','Urutan linear asam amino yang dihubungkan ikatan peptida','Lipatan tiga dimensi satu rantai akibat interaksi rantai samping','Pola α-heliks dan β-sheet akibat ikatan hidrogen'],
    x:'Contoh klasik: hemoglobin yang tersusun dari beberapa subunit globin.' },

  { t:'mcq', k:'struktur', q:'Asam amino esensial adalah asam amino yang…',
    o:['Hanya dapat diperoleh dari makanan','Hanya dibuat oleh hati','Tidak dipakai untuk sintesis protein','Selalu bermuatan negatif'],
    x:'Kekurangan satu saja asam amino esensial sudah cukup untuk menghentikan sintesis protein.' },

  { t:'mcq', k:'struktur', q:'Glisin, alanin, dan leusin tergolong asam amino…',
    o:['Nonpolar alifatik','Polar tak bermuatan','Bermuatan positif','Bermuatan negatif'],
    x:'Rantai samping hidrofobik cenderung terlipat ke bagian dalam protein.' },

  { t:'mcq', k:'struktur', q:'Serin, treonin, dan asparagin tergolong asam amino…',
    o:['Polar tak bermuatan','Nonpolar alifatik','Nonpolar aromatik','Bermuatan negatif'],
    x:'Rantai samping hidrofilik, mampu membentuk ikatan hidrogen dengan air.' },

  { t:'mcq', k:'struktur', q:'Fungsi protein kolagen dalam tubuh adalah…',
    o:['Memberi kekuatan tarik pada tulang, otot, dan tendon','Mengangkut oksigen dari paru ke jaringan','Mengkatalisis hampir seluruh reaksi metabolisme sel','Menjadi molekul sinyal dan reseptor hormon'],
    x:'Kolagen berperan sebagai protein struktural jaringan.' },

  { t:'mcq', k:'struktur', q:'Protein yang mengikat dan membawa oksigen dari paru ke jaringan serta membantu transpor CO₂ adalah…',
    o:['Hemoglobin','Fibrinogen','Elastin','Protamin'],
    x:'Hemoglobin: contoh protein pengangkut molekul.' },

  { t:'mcq', k:'struktur', q:'Bagian asam amino yang membedakan satu asam amino dari yang lain adalah…',
    o:['Rantai samping (gugus R)','Gugus amino (−NH₂)','Gugus karboksil (−COOH)','Karbon-α (pusat asam amino)'],
    x:'Setiap asam amino punya gugus amino, gugus karboksil, dan karbon-α yang sama. Gugus R yang membedakannya.' },

  { t:'tf', k:'struktur', q:'Ikatan peptida terbentuk ketika gugus karboksil satu asam amino bereaksi dengan gugus amino asam amino lain sambil melepas air.', a:true,
    x:'Reaksi kondensasi (−H₂O) antara −COOH dan −NH₂ menghasilkan ikatan peptida (−CO−NH−).' },

  /* ───────────── PENCERNAAN PROTEIN ───────────── */
  { t:'mcq', k:'pencernaan', q:'Peran mulut pada pencernaan protein adalah…',
    o:['Pengunyahan yang memperluas permukaan makanan','Denaturasi protein oleh asam klorida','Pemecahan ikatan peptida oleh tripsin','Penyerapan asam amino ke dalam darah'],
    x:'Tiga stasiun: mulut (mekanis) → lambung (HCl + pepsin) → usus halus (enzim pankreas dan brush border).' },

  { t:'mcq', k:'pencernaan', q:'Sel lambung yang menyekresi HCl dan faktor intrinsik adalah…',
    o:['Sel parietal','Sel chief','Sel goblet','Sel D'],
    x:'Sel parietal: menurunkan pH lumen dan membantu absorpsi vitamin B12 (lewat faktor intrinsik).' },

  { t:'mcq', k:'pencernaan', q:'Sel chief (sel peptik) menyekresi…',
    o:['Pepsinogen','HCl','Gastrin','Mukus'],
    x:'Pepsinogen adalah zimogen (prekursor inaktif) protease lambung.' },

  { t:'mcq', k:'pencernaan', q:'Sel goblet di lambung menyekresi…',
    o:['Mukus pelindung lambung','Pepsinogen dan HCl','Somatostatin penghambat asam','Gastrin perangsang asam'],
    x:'Mukus melindungi dinding lambung dari asam dan enzim.' },

  { t:'mcq', k:'pencernaan', q:'Hormon yang merangsang sekresi asam lambung dilepaskan oleh sel…',
    o:['Sel G (gastrin)','Sel D (somatostatin)','Sel goblet','Sel chief'],
    x:'Sel G → gastrin (merangsang asam). Sel D → somatostatin (menghambat asam).' },

  { t:'mcq', k:'pencernaan', q:'Somatostatin dari sel D berfungsi untuk…',
    o:['Menghambat sekresi asam lambung','Merangsang sekresi asam lambung','Mengaktifkan pepsinogen','Menetralkan kimus'],
    x:'Somatostatin = rem bagi sekresi asam lambung.' },

  { t:'mcq', k:'pencernaan', q:'Faktor intrinsik dari sel parietal diperlukan untuk absorpsi vitamin…',
    o:['B12','C','D','K'],
    x:'Tanpa faktor intrinsik, vitamin B12 tidak dapat diserap dengan baik.' },

  { t:'mcq', k:'pencernaan', q:'Lingkungan asam lumen lambung berada pada kisaran pH…',
    o:['1,5 – 3,5','4 – 5','6 – 7','8 – 9'],
    x:'pH asam ini mengaktifkan pepsinogen dan mendenaturasi protein makanan.' },

  { t:'tf', k:'pencernaan', q:'HCl lambung hanya menurunkan pH dan tidak berperan dalam mengaktifkan pepsinogen.', a:false,
    x:'HCl menciptakan pH optimum bagi pepsin sekaligus memicu aktivasi pepsinogen, dan mendenaturasi protein makanan.' },

  { t:'mcq', k:'pencernaan', q:'Pepsinogen berubah menjadi pepsin aktif setelah HCl melepas berapa asam amino dari ujung N?',
    o:['44 asam amino','4 asam amino','144 asam amino','Tidak ada'],
    x:'Pelepasan 44 asam amino dari ujung N menghasilkan pepsin aktif.' },

  { t:'mcq', k:'pencernaan', q:'Pepsin bekerja optimal pada pH sekitar…',
    o:['2','5','8','11'],
    x:'Pepsin adalah protease asam; pH optimum ± 2.' },

  { t:'mcq', k:'pencernaan', q:'Pepsin memutus ikatan peptida pada residu…',
    o:['Phe, Tyr, Trp, dan Met','Arg dan Lys (residu basa)','Gly, Ala, dan Ser (kecil)','Pro dan hidroksiprolin'],
    x:'Pepsin adalah endopeptidase yang memotong di sekitar residu aromatik/hidrofobik. Arg/Lys = tripsin; Gly/Ala/Ser = elastase.' },

  { t:'mcq', k:'pencernaan', q:'Dua residu aspartat pada situs aktif pepsin berfungsi untuk…',
    o:['Mengaktifkan air untuk memotong ikatan peptida','Mengikat ion seng sebagai kofaktor','Mengikat vitamin B12 di lumen lambung','Menetralkan HCl yang berlebih di lumen'],
    x:'Pepsin tergolong protease aspartat (protease asam).' },

  { t:'mcq', k:'pencernaan', q:'Hasil akhir kerja pepsin di lambung berupa…',
    o:['Proteosa dan pepton','Asam amino bebas','Urea dan amonia','Metaprotein saja'],
    x:'Pepsin menghasilkan fragmen peptida; pemecahan lanjut terjadi di usus halus.' },

  { t:'mcq', k:'pencernaan', q:'Renin (kimosin) pada lambung bayi berfungsi…',
    o:['Mengubah kasein menjadi parakasein yang menggumpal','Mengaktifkan tripsinogen menjadi tripsin','Menghasilkan HCl untuk menurunkan pH','Melepas faktor intrinsik untuk vitamin B12'],
    x:'Susu menggumpal sehingga lebih lama tertahan di lambung dan mudah dicerna pepsin. Renin tidak ditemukan pada orang dewasa.' },

  { t:'mcq', k:'pencernaan', q:'Saraf vagus (ACh) dan histamin secara langsung merangsang…',
    o:['Sel parietal','Sel goblet','Sel S di duodenum','Sel D'],
    x:'ACh + histamin merangsang sel parietal untuk menyekresi asam.' },

  { t:'mcq', k:'pencernaan', q:'Sel S di duodenum mendeteksi asam lalu melepaskan…',
    o:['Sekretin','Gastrin','Somatostatin','Enterokinase'],
    x:'Sekretin juga ikut merangsang pelepasan pepsinogen (bersama asam).' },

  { t:'mcq', k:'pencernaan', q:'Enzim yang membentuk H₂CO₃ dari CO₂ dan H₂O di sel parietal adalah…',
    o:['Karbonat anhidrase','Pepsin','Enterokinase','Aminopeptidase'],
    x:'H₂CO₃ terurai menjadi H⁺ dan HCO₃⁻. H⁺ dipompa ke lumen (pompa H⁺, ATP), Cl⁻ keluar lewat kanal Cl⁻ → terbentuk HCl.' },

  { t:'mcq', k:'pencernaan', q:'HCO₃⁻ yang terbentuk di sel parietal keluar ke sisi darah dengan ditukar dengan ion…',
    o:['Cl⁻','Na⁺','Ca²⁺','Zn²⁺'],
    x:'Penukar anion: HCO₃⁻ keluar ke darah, Cl⁻ masuk sel lalu keluar ke lumen untuk bergabung dengan H⁺.' },

  { t:'mcq', k:'pencernaan', q:'Getah empedu dan getah pankreas yang bersifat basa menetralkan kimus asam sehingga pH duodenum ± …',
    o:['8','2','4','11'],
    x:'pH ± 8 adalah optimum bagi enzim pankreas.' },

  { t:'mcq', k:'pencernaan', q:'Hormon yang merangsang sekresi getah pankreas kaya enzim ke duodenum adalah…',
    o:['Kolesistokinin (CCK)','Gastrin dari sel G','Somatostatin dari sel D','Histamin lokal lambung'],
    x:'CCK = pankreozimin.' },

  { t:'mcq', k:'pencernaan', q:'Enzim pada membran mikrovili usus yang memicu aktivasi tripsinogen adalah…',
    o:['Enterokinase','Pepsin','Karbonat anhidrase','Prolidase'],
    x:'Enterokinase mengubah tripsinogen menjadi tripsin — pemicu awal kaskade aktivasi.' },

  { t:'order', k:'pencernaan', q:'Urutkan kaskade aktivasi enzim pankreas di duodenum!',
    o:['Enterokinase mengaktifkan tripsinogen menjadi tripsin','Tripsin mengaktifkan tripsinogen lain (autokatalisis)','Tripsin mengaktifkan kimotripsinogen, proelastase, prokarboksipeptidase','Terbentuk kimotripsin, elastase, dan karboksipeptidase'],
    x:'Enterokinase = pemicu; tripsin = pengaktif massal.' },

  { t:'mcq', k:'pencernaan', q:'Tripsin memutus ikatan peptida setelah asam amino…',
    o:['Basa (Arg, Lys, His)','Aromatik (Phe, Tyr, Trp)','Glisin, alanin, serin','Prolin saja'],
    x:'Tripsin diaktifkan oleh enterokinase dan tripsin sendiri.' },

  { t:'mcq', k:'pencernaan', q:'Kimotripsin memutus ikatan peptida setelah asam amino…',
    o:['Aromatik (Phe, Tyr, Trp)','Basa (Arg, Lys)','Glisin, alanin, serin','Asam (Asp, Glu)'],
    x:'Kimotripsin bekerja pada pH 7–8 dan diaktifkan oleh tripsin.' },

  { t:'mcq', k:'pencernaan', q:'Enzim pankreas yang memutus ikatan glisin, alanin, dan serin serta mencerna elastin dan kolagen adalah…',
    o:['Elastase','Tripsin','Kimotripsin','Karboksipeptidase A'],
    x:'Elastase aktif pada pH 8, diaktifkan dari proelastase oleh tripsin.' },

  { t:'mcq', k:'pencernaan', q:'Karboksipeptidase pankreas merupakan eksopeptidase yang bergantung pada ion…',
    o:['Seng (Zn)','Besi (Fe)','Kalium (K)','Klorida (Cl)'],
    x:'Karboksipeptidase A melepas asam amino aromatik/hidrofobik, B melepas lisin dan arginin — dari ujung C.' },

  { t:'mcq', k:'pencernaan', q:'Aktivasi tripsinogen secara dini di dalam pankreas dapat menyebabkan…',
    o:['Pankreatitis akut (autodigesti pankreas)','Defisiensi vitamin B12 (anemia)','Alergi makanan akibat kebocoran usus','Penumpukan amonia di dalam hati'],
    x:'Itulah alasan mengapa protease disekresi sebagai zimogen inaktif.' },

  { t:'mcq', k:'pencernaan', q:'Mengapa enzim protease disekresi dalam bentuk zimogen inaktif?',
    o:['Agar tidak merusak jaringan sebelum tiba di tujuan','Agar enzim lebih cepat larut dalam cairan lambung','Agar enzim tetap aktif tanpa membutuhkan pH asam','Agar enzim dapat disimpan sebagai cadangan protein'],
    x:'Pepsinogen, tripsinogen, kimotripsinogen, dst. baru aktif di lumen.' },

  { t:'mcq', k:'pencernaan', q:'Aminopeptidase brush border melepas asam amino secara bertahap dari…',
    o:['Ujung amino (ujung N) rantai peptida','Ujung karboksil (ujung C) rantai peptida','Bagian tengah rantai peptida','Gugus R'],
    x:'Aminopeptidase = eksopeptidase ujung N (memerlukan kofaktor Zn, Mn, atau Mg).' },

  { t:'mcq', k:'pencernaan', q:'Enzim brush border yang melepas residu prolin dari fragmen kolagen yang sulit dipotong protease umum adalah…',
    o:['Prolidase','Elastase','Pepsin','Enterokinase'],
    x:'Prolidase melengkapi aminopeptidase, tripeptidase, dan dipeptidase.' },

  { t:'mcq', k:'pencernaan', q:'Enzim yang memotong ikatan peptida di bagian DALAM rantai polipeptida disebut…',
    o:['Endopeptidase','Eksopeptidase','Aminopeptidase','Zimogen'],
    x:'Endopeptidase: pepsin, tripsin, kimotripsin, elastase. Eksopeptidase: karboksipeptidase dan aminopeptidase.' },

  { t:'order', k:'pencernaan', q:'Urutkan perjalanan protein makanan menjadi asam amino!',
    o:['HCl lambung → protein terdenaturasi (metaprotein)','Pepsin → proteosa dan pepton','Endopeptidase pankreas → peptida kecil','Eksopeptidase → di- dan tripeptida','Enzim brush border → asam amino'],
    x:'Pemecahan bertahap dari lambung hingga brush border usus halus.' },

  /* ───────────── ABSORPSI & TRANSPOR ───────────── */
  { t:'mcq', k:'absorpsi', q:'Sekitar berapa persen protein makanan dicerna dan diserap langsung di segmen duodenum?',
    o:['50 – 60%','5 – 10%','90 – 100%','Hampir 0%'],
    x:'Sekitar 50–60% protein makanan diserap di duodenum.' },

  { t:'mcq', k:'absorpsi', q:'Di lumen usus, perbandingan produk pencernaan protein yang masuk ke enterosit kira-kira…',
    o:['± 20% asam amino dan ± 80% di-/tripeptida','± 80% asam amino dan ± 20% di-/tripeptida','100% asam amino','100% protein utuh'],
    x:'Keduanya diserap lewat transporter yang berbeda.' },

  { t:'tf', k:'absorpsi', q:'Asam amino bebas dan di-/tripeptida diserap lewat transporter yang sama.', a:false,
    x:'Asam amino memakai transporter asam amino; di-/tripeptida memakai transporter peptida yang terpisah.' },

  { t:'mcq', k:'absorpsi', q:'Di dalam enterosit, di- dan tripeptida mengalami…',
    o:['Hidrolisis menjadi asam amino','Sintesis menjadi albumin','Deaminasi menjadi urea','Dibuang kembali ke lumen'],
    x:'Di sisi darah, ± 90% keluar sebagai asam amino bebas.' },

  { t:'mcq', k:'absorpsi', q:'Setelah diserap, asam amino dari mukosa usus masuk ke aliran darah melalui…',
    o:['Vena porta menuju hati','Arteri koroner menuju jantung','Pembuluh limfe menuju paru','Duktus empedu'],
    x:'Hati adalah pusat pengolahan asam amino pascaserap.' },

  { t:'mcq', k:'absorpsi', q:'Alergi makanan terjadi ketika…',
    o:['Molekul protein besar lolos lewat celah antarsel dan memicu antibodi','Semua protein makanan terpecah sempurna menjadi asam amino bebas','Sel parietal menghasilkan faktor intrinsik secara berlebihan','Pepsinogen tidak sempat diaktifkan oleh asam klorida lambung'],
    x:'Molekul besar tersebut bersifat imunogenik.' },

  { t:'mcq', k:'absorpsi', q:'Absorpsi asam amino dan peptida terutama terjadi pada sel…',
    o:['Enterosit usus halus','Sel parietal lambung','Sel chief lambung','Sel asinus pankreas'],
    x:'Brush border memperluas permukaan sekaligus membawa enzim pencernaan terakhir.' },

  /* ───────────── METABOLISME PROTEIN ───────────── */
  { t:'mcq', k:'metabolisme', q:'Manakah yang BUKAN masukan ke kolam asam amino?',
    o:['Urea','Protein makanan','Protein jaringan','Sintesis asam amino in vivo'],
    x:'Urea adalah keluaran (pembuangan nitrogen). Keluaran lain: sintesis protein, glukosa/lipid/badan keton, senyawa nitrogen (purin, pirimidin).' },

  { t:'mcq', k:'metabolisme', q:'Pada orang dewasa sehat, keseimbangan nitrogen dipertahankan karena…',
    o:['Sintesis dan degradasi protein seimbang','Protein disimpan dalam bentuk glikogen','Nitrogen tidak pernah dikeluarkan tubuh','Hanya terjadi sintesis protein baru'],
    x:'Keseimbangan nitrogen nol = sintesis ≈ degradasi.' },

  { t:'mcq', k:'metabolisme', q:'Deaminasi asam amino menghasilkan…',
    o:['NH₃ dan α-ketoasam','Amina dan CO₂','Glukosa dan lemak','Albumin'],
    x:'Dekarboksilasi menghasilkan amina + CO₂. Transaminasi meneruskan gugus amino lewat glutamat.' },

  { t:'mcq', k:'metabolisme', q:'Dekarboksilasi asam amino menghasilkan…',
    o:['Amina + CO₂','NH₃ + α-ketoasam','Urea + air','Piruvat + ATP'],
    x:'Tiga jalur utama: deaminasi, dekarboksilasi, transformasi (transaminasi).' },

  { t:'mcq', k:'metabolisme', q:'Gugus amino dari berbagai asam amino dikumpulkan lewat…',
    o:['Glutamat (↔ α-ketoglutarat)','Albumin (protein plasma)','Pepsinogen (zimogen)','Urea (hasil akhir)'],
    x:'Glutamat ↔ α-ketoglutarat adalah pusat pengumpulan nitrogen.' },

  { t:'mcq', k:'metabolisme', q:'Amonia (NH₃) toksik diubah menjadi urea melalui siklus urea di…',
    o:['Hati','Lambung','Pankreas','Usus besar'],
    x:'Urea larut air, dibawa darah ke ginjal untuk diekskresi lewat urin.' },

  { t:'tf', k:'metabolisme', q:'Siklus urea mencegah penumpukan nitrogen yang toksik bagi sistem saraf.', a:true,
    x:'Amonia di hati → urea → darah → ginjal → urin.' },

  { t:'order', k:'metabolisme', q:'Urutkan jalur pembuangan nitrogen berlebih!',
    o:['Amonia (NH₃) dari deaminasi','Hati mengubahnya menjadi urea (siklus urea)','Urea dibawa darah ke ginjal','Urea diekskresikan lewat urin'],
    x:'Detoksifikasi amonia: hati → ginjal.' },

  { t:'mcq', k:'metabolisme', q:'Rangka karbon asam amino KETOGENIK diubah menjadi…',
    o:['Asetil-KoA','Piruvat lalu glukosa','Urea','Amonia'],
    x:'Asetil-KoA → asam lemak, badan keton, atau dioksidasi di siklus asam sitrat. Jalur glukogenik → piruvat/oksaloasetat → glukoneogenesis.' },

  { t:'mcq', k:'metabolisme', q:'Rangka karbon asam amino GLUKOGENIK dapat masuk ke jalur…',
    o:['Glukoneogenesis','Sintesis urea langsung','Translasi mRNA','Pemecahan di brush border'],
    x:'Oksaloasetat yang terbentuk juga langsung masuk jalur glukoneogenesis.' },

  { t:'mcq', k:'metabolisme', q:'Manakah yang BUKAN titik masuk rangka karbon asam amino ke siklus Krebs?',
    o:['Isositrat','Asetil-KoA','Suksinil-KoA','Oksaloasetat'],
    x:'Lima titik masuk: asetil-KoA, glutamat (α-ketoglutarat), suksinil-KoA, fumarat, oksaloasetat.' },

  { t:'mcq', k:'metabolisme', q:'BCAA (branched-chain amino acids) terdiri dari…',
    o:['Leusin, isoleusin, valin','Lisin, arginin, histidin','Serin, treonin, tirosin','Glisin, alanin, prolin'],
    x:'BCAA dimetabolisme lewat BCAT1/BCAT2 menjadi BCKA, lalu BCKDH.' },

  { t:'mcq', k:'metabolisme', q:'Asam amino yang berperan sebagai sinyal pengaktif mTOR (regulator utama sintesis protein) adalah…',
    o:['Leusin','Glisin','Prolin','Sistein'],
    x:'Leusin dan BCAA mengaktifkan mTOR; jalur BCAT kini banyak dikaji dalam proliferasi sel kanker.' },

  { t:'order', k:'metabolisme', q:'Urutkan jalur katabolisme BCAA!',
    o:['BCAA masuk ke sel','BCAT1/BCAT2 membentuk BCKA','BCKDH mengolah BCKA','Terbentuk asetil-KoA dan suksinil-KoA'],
    x:'BCAA → (BCAT1/2) → BCKA → (BCKDH) → asetil-KoA / suksinil-KoA.' },

  { t:'mcq', k:'metabolisme', q:'Glutamin masuk ke sel melalui transporter…',
    o:['SLC1A5','BCKDH','LAT1 saja','Enterokinase'],
    x:'Glutamin → glutamat → α-ketoglutarat → siklus Krebs.' },

  { t:'mcq', k:'metabolisme', q:'Tiga tahap translasi pada ribosom secara berurutan adalah…',
    o:['Inisiasi, elongasi, terminasi','Elongasi, inisiasi, terminasi','Terminasi, inisiasi, elongasi','Transkripsi, replikasi, translasi'],
    x:'Translasi memakai cetakan mRNA dan pembawa asam amino tRNA.' },

  { t:'order', k:'metabolisme', q:'Urutkan tahap translasi!',
    o:['Inisiasi: ribosom dirakit, Met-tRNA pada kodon start','Elongasi: ikatan peptida terbentuk, ribosom bergeser','Terminasi: faktor pelepas mengikat kodon stop','Rantai polipeptida dilepas'],
    x:'Inisiasi → elongasi → terminasi.' },

  { t:'mcq', k:'metabolisme', q:'Dibandingkan replikasi DNA (10⁻⁸–10⁻¹⁰), tingkat galat translasi mRNA…',
    o:['Jauh lebih tinggi (± 10⁻⁴)','Jauh lebih rendah (± 10⁻¹²)','Sama persis','Tidak pernah terjadi galat'],
    x:'Galat translasi ± 10⁻⁴ — lebih tinggi daripada replikasi DNA.' },

  { t:'mcq', k:'metabolisme', q:'Albumin disintesis di hati dan berperan untuk…',
    o:['Transpor zat dalam darah dan menjaga tekanan osmotik plasma','Mengaktifkan pepsinogen menjadi pepsin di lambung','Memecah kolagen dan elastin di lumen usus','Membentuk urea dari amonia dalam siklus urea'],
    x:'Albumin adalah protein globular utama plasma.' },

  { t:'mcq', k:'metabolisme', q:'Mengapa asupan protein harian tetap dibutuhkan setiap hari?',
    o:['Karena tubuh tidak punya simpanan protein khusus','Karena protein tidak pernah dipecah di dalam sel','Karena protein hanya dipakai sebagai sumber energi','Karena urea harus diganti setiap hari'],
    x:'Ringkasan materi: pemecahan bertahap → asam amino → kolam metabolik → sintesis protein; tidak ada simpanan.' }
];
