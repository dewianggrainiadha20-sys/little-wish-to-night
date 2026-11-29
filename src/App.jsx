import React, { useEffect, useMemo, useState } from "react";

const INGREDIENTS = [
  { id: "flour", name: "Tepung", icon: "🌾", x: 18, y: 65, vendor: "Bu Sari" },
  { id: "egg", name: "Telur", icon: "🥚", x: 39, y: 72, vendor: "Pak Bimo" },
  { id: "milk", name: "Susu", icon: "🥛", x: 63, y: 65, vendor: "Mbak Lila" },
  { id: "berry", name: "Stroberi", icon: "🍓", x: 82, y: 75, vendor: "Kak Nara" },
];
const MISSIONS = [
  "Cari semua bahan kue di pasar malam",
  "Ikuti jalan setapak menuju puncak",
  "Racik kue ulang tahunmu",
  "Temui Pak Ranu dan minta bantuan",
  "Nyalakan lilin di atas kue",
  "Sambut warga desa di puncak",
  "Baca surat kecil dari Pak Ranu",
];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export default function App() {
  const [started, setStarted] = useState(false);
  const [zone, setZone] = useState("market");
  const [player, setPlayer] = useState({ x: 50, y: 77, face: 1 });
  const [step, setStep] = useState(0);
  const [items, setItems] = useState([]);
  const [dialogue, setDialogue] = useState(null);
  const [toast, setToast] = useState("");
  const [mix, setMix] = useState([]);
  const [letter, setLetter] = useState(false);
  const [celebration, setCelebration] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const objects = useMemo(() => {
    if (zone === "market") return INGREDIENTS.filter((i) => !items.includes(i.id)).map((i) => ({ ...i, type: "ingredient" }));
    if (zone === "mountain") return [{ id: "trail", name: "Jalan setapak", icon: "🪨", x: 51, y: 44, type: "trail" }];
    if (zone === "summit") return [
      ...(step === 2 ? [{ id: "cake", name: "Meja kue", icon: "🎂", x: 50, y: 59, type: "cake" }] : []),
      ...(step === 3 ? [{ id: "ranu", name: "Pak Ranu", icon: "🧓", x: 75, y: 57, type: "ranu" }] : []),
      ...(step === 4 ? [{ id: "cake", name: "Kue ulang tahun", icon: "🎂", x: 50, y: 59, type: "light" }] : []),
      ...(step >= 5 ? [{ id: "villagers", name: "Warga desa", icon: "🎉", x: 50, y: 42, type: "villagers" }] : []),
      ...(step === 6 ? [{ id: "letter", name: "Surat dari Pak Ranu", icon: "✉️", x: 75, y: 57, type: "letter" }] : []),
    ];
    return [];
  }, [zone, items, step]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const openDialogue = (name, text, choices = []) => setDialogue({ name, text, choices });

  const move = (dx, dy) => {
    if (!started || dialogue || letter || celebration) return;
    setPlayer((p) => {
      const next = { x: clamp(p.x + dx, 5, 95), y: clamp(p.y + dy, 30, 88), face: dx === 0 ? p.face : dx > 0 ? 1 : -1 };
      if (zone === "market" && next.y < 35) {
        if (items.length === 4) {
          setZone("mountain");
          setPlayer({ x: 50, y: 80, face: 1 });
          setStep(1);
          notify("Semua bahan sudah terkumpul. Jalan menuju gunung terbuka!");
        } else {
          notify("Cari dulu semua bahan kue di pasar, ya!");
          return p;
        }
      }
      if (zone === "mountain" && next.y < 37) {
        setZone("summit");
        setPlayer({ x: 50, y: 79, face: 1 });
        setStep(2);
        notify("Kamu sampai di puncak! Saatnya meracik kue.");
      }
      if (zone === "summit" && next.y > 90) {
        setZone("mountain");
        setPlayer({ x: 50, y: 34, face: -1 });
      }
      return next;
    });
  };

  useEffect(() => {
    const onKey = (e) => {
      const map = { ArrowUp: [0, -3], KeyW: [0, -3], ArrowDown: [0, 3], KeyS: [0, 3], ArrowLeft: [-3, 0], KeyA: [-3, 0], ArrowRight: [3, 0], KeyD: [3, 0] };
      if (map[e.code]) { e.preventDefault(); move(...map[e.code]); }
      if (e.code === "KeyE" || e.code === "Enter") interact();
      if (e.code === "Escape") { setDialogue(null); setShowHelp(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const interact = (object) => {
    if (!started) return;
    const target = object || objects.find((o) => Math.hypot(player.x - o.x, player.y - o.y) < 13);
    if (!target) { notify("Dekati karakter atau benda yang ingin kamu ajak berinteraksi."); return; }
    if (target.type === "ingredient") {
      const data = INGREDIENTS.find((i) => i.id === target.id);
      openDialogue(data.vendor, `Hai! Kamu sedang menyiapkan sesuatu yang spesial, ya? Ini ${data.name.toLowerCase()} yang kamu cari. Ambil, semoga kuenya enak!`, [
        { label: `Ambil ${data.name}`, action: () => { setItems((old) => [...old, data.id]); setDialogue(null); notify(`${data.name} berhasil didapatkan!`); if (items.length === 3) notify("Lengkap! Semua bahan kue sudah terkumpul."); } },
        { label: "Nanti dulu", action: () => setDialogue(null) },
      ]);
    } else if (target.type === "cake") {
      openDialogue("Meja Peracik", "Semua bahan sudah siap. Susun bahan-bahan ini untuk membuat kue ulang tahun!", [{ label: "Mulai meracik", action: () => { setDialogue(null); setMix([]); } }]);
      setMix(["open"]);
    } else if (target.type === "light") {
      openDialogue("Kue Ulang Tahun", "Kuenya sudah siap! Sekarang gunakan cahaya dari Pak Ranu untuk menyalakan lilin.", [{ label: "Nyalakan lilin ✨", action: () => { setDialogue(null); setStep(5); setCelebration(true); } }]);
    } else if (target.type === "ranu") {
      openDialogue("Pak Ranu", "Wah, kuenya cantik sekali! Ini kotak korek untuk menyalakan lilinnya. Sebuah harapan akan terasa lebih indah saat dirayakan bersama.", [{ label: "Terima kotak korek", action: () => { setDialogue(null); setStep(4); notify("Kotak korek diterima. Kembali ke meja kue!"); } }]);
    } else if (target.type === "villagers") {
      openDialogue("Warga Desa", "Kejutan! Kami semua datang untuk merayakan hari istimewamu. Selamat ulang tahun!", [{ label: "Terima kasih!", action: () => { setDialogue(null); setStep(6); } }]);
    } else if (target.type === "letter") {
      setDialogue(null); setLetter(true); setStep(7);
    } else if (target.type === "trail") {
      notify("Terus ikuti jalan batu sampai ke puncak gunung.");
    }
  };

  const finishMix = () => {
    if (mix.length < 4) { notify("Masukkan semua bahan terlebih dahulu!"); return; }
    setMix([]);
    setStep(3);
    notify("Kue berhasil dibuat! Cari Pak Ranu di dekat pohon besar.");
  };

  const closeCelebration = () => { setCelebration(false); setStep(6); notify("Perayaan dimulai! Ada seseorang yang ingin memberikan surat untukmu."); };

  const renderScene = () => (
    <div className={`scene ${zone}`}>
      <div className="sky"><div className="moon"/><div className="stars">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ left: ((i * 37) % 97) + "%", top: ((i * 19) % 55) + "%", animationDelay: (i % 5) + "s" }}/>)}</div></div>
      <div className="far-hills"/><div className="near-hills"/>
      {zone === "market" && <>
        <div className="market-sign">PASAR MALAM <span>✦</span></div>
        <div className="stall stall-one"><b>Bu Sari</b><span>🌾 🥖</span></div>
        <div className="stall stall-two"><b>Pak Bimo</b><span>🥚 🧺</span></div>
        <div className="stall stall-three"><b>Mbak Lila</b><span>🥛 🍶</span></div>
        <div className="stall stall-four"><b>Kak Nara</b><span>🍓 🍒</span></div>
        <div className="path market-path"/>
      </>}
      {zone === "mountain" && <>
        <div className="mountain-peak"/><div className="mountain-path"><i/><i/><i/><i/><i/></div>
        <div className="pine pine-a">♠</div><div className="pine pine-b">♠</div><div className="signpost">PUNCAK →</div>
      </>}
      {zone === "summit" && <>
        <div className="summit-ground"/><div className="summit-tree">🌳</div><div className="picnic-lights">✦ ───── ✦ ───── ✦</div>
        {step >= 5 && <div className="villager-row"><span>🧑🏻</span><span>👩🏽</span><span>🧔🏻</span><span>👧🏼</span><span>👵🏻</span></div>}
        {step >= 2 && <div className="cake-table"><div className="cake-emoji">🎂</div><small>{step >= 4 ? "SELAMAT ULANG TAHUN!" : "MEJA PERACIK KUE"}</small></div>}
      </>}
      {objects.map((o) => <button key={o.id} className={`world-object ${o.type}`} style={{ left: o.x + "%", top: o.y + "%" }} onClick={() => interact(o)}><span>{o.icon}</span><small>{o.name}</small></button>)}
      <div className="player-character" style={{ left: player.x + "%", top: player.y + "%", transform: `translate(-50%,-75%) scaleX(${player.face})` }}>
        <span className="player-shadow"/><span className="player-body">🧑🏻‍🦱</span><small>KAMU</small>
      </div>
      {zone !== "market" && <div className="zone-label">{zone === "mountain" ? "JALAN MENUJU PUNCAK" : "PUNCAK HARAPAN"}</div>}
      {zone === "market" && <div className="exit-label">↑ JALAN KE GUNUNG</div>}
    </div>
  );

  return <main className="game-shell">
    {!started ? <section className="title-screen">
      <div className="title-stars">✦　·　✧　·　✦</div><div className="title-moon">☾</div>
      <p className="eyebrow">A LITTLE WISH TONIGHT PRESENTS</p>
      <h1>A Little Wish<br/><em>Tonight</em></h1>
      <p className="intro-copy">Ada sebuah kejutan kecil yang menunggumu di puncak gunung. Mau ikut menyiapkannya?</p>
      <button className="primary-btn" onClick={() => setStarted(true)}>Mulai Petualangan <span>→</span></button>
      <p className="tiny-note">Petualangan kecil penuh cerita dan kejutan.</p>
    </section> : <>
      <header className="topbar"><div className="brand">✦ A LITTLE WISH TONIGHT</div><div className="top-actions"><button onClick={() => setShowHelp(!showHelp)}>Petunjuk ?</button><button onClick={() => {setStarted(false);setZone("market");setStep(0);setItems([]);setPlayer({x:50,y:77,face:1});}}>Ulangi ↻</button></div></header>
      <section className="game-layout">
        <aside className="mission-card"><small>JURNAL PETUALANGAN</small><h2>{MISSIONS[Math.min(step, 6)]}</h2><div className="progress-track"><i style={{ width: (Math.min(step, 7) / 7 * 100) + "%" }}/></div><div className="inventory">{INGREDIENTS.map((it) => <span key={it.id} className={items.includes(it.id) ? "collected" : ""}>{items.includes(it.id) ? "✓" : "○"} {it.name}</span>)}</div></aside>
        <section className="play-area">{renderScene()}<div className="scene-tip">{zone === "market" ? "Dekati penjual dan tekan E untuk berbicara" : zone === "mountain" ? "Terus berjalan ke arah atas untuk mencapai puncak" : "Jelajahi puncak dan temui karakter di sekitarmu"}</div></section>
      </section>
      <nav className="controls"><div className="dpad"><button onClick={() => move(0,-4)}>▲</button><div><button onClick={() => move(-4,0)}>◀</button><button onClick={() => move(0,4)}>▼</button><button onClick={() => move(4,0)}>▶</button></div></div><div className="keyboard-hint">GERAK: WASD / TOMBOL PANAH <span>INTERAKSI: E</span></div><button className="interact-btn" onClick={() => interact()}>E · INTERAKSI</button></nav>
      {toast && <div className="toast">{toast}</div>}
      {showHelp && <div className="modal-backdrop"><article className="help-modal"><button className="close" onClick={() => setShowHelp(false)}>×</button><small>PETUNJUK BERMAIN</small><h2>Jelajahi dan temukan kejutan</h2><p>Gunakan tombol WASD atau panah untuk berjalan. Dekati penjual, benda, atau karakter lalu tekan E untuk berinteraksi. Di HP, gunakan tombol arah di bawah layar.</p><button className="primary-btn" onClick={() => setShowHelp(false)}>Mengerti</button></article></div>}
      {dialogue && <div className="modal-backdrop"><article className="dialogue-box"><div className="dialogue-avatar">{dialogue.name === "Pak Ranu" ? "🧓🏻" : dialogue.name === "Meja Peracik" ? "👩🏻‍🍳" : "🧑🏻"}</div><small>SEDANG BERBICARA</small><h2>{dialogue.name}</h2><p>{dialogue.text}</p><div className="dialogue-choices">{dialogue.choices.map((c, i) => <button key={i} onClick={c.action}>{c.label}</button>)}</div></article></div>}
      {mix.length > 0 && <div className="modal-backdrop"><article className="mix-modal"><small>MINI GAME · DAPUR KECIL</small><h2>Racik kue ulang tahun</h2><p>Masukkan empat bahan ke dalam mangkuk. Pilih semuanya untuk menyelesaikan resep.</p><div className="mix-bowl">🥣</div><div className="mix-ingredients">{INGREDIENTS.map((it) => <button key={it.id} className={mix.includes(it.id) ? "selected" : ""} onClick={() => setMix((old) => old.includes(it.id) ? old : [...old, it.id])}>{it.icon}<small>{it.name}</small>{mix.includes(it.id) && "✓"}</button>)}</div><div className="mix-count">{mix.filter(x => x !== "open").length} / 4 bahan dimasukkan</div><button className="primary-btn" disabled={mix.filter(x => x !== "open").length !== 4} onClick={finishMix}>Selesaikan kue ✦</button></article></div>}
      {celebration && <div className="celebration-screen"><div className="fireworks">✦　✧　✦　✧　✦</div><div className="big-cake">🎂</div><p>SEMUA WARGA DATANG!</p><h2>HAPPY BIRTHDAY!</h2><p>Hari ini, semua harapan baik berkumpul untukmu.</p><button className="primary-btn" onClick={closeCelebration}>Lanjutkan ✦</button></div>}
      {letter && <div className="modal-backdrop"><article className="letter-card"><div className="letter-stamp">✉</div><small>SURAT KECIL UNTUKMU</small><h2>Happy Birthday!</h2><p>Semoga di usia barumu, selalu ada keberanian untuk mencoba hal baru, ketenangan saat menghadapi hari yang sulit, dan orang-orang baik yang menemani perjalananmu.</p><p>Jangan terburu-buru menjadi sempurna. Setiap langkah kecil tetap berarti. Terus tumbuh, terus bermimpi, dan nikmati perjalananmu sendiri.</p><p className="signature">Dengan banyak doa baik,<br/><b>Pak Ranu & warga desa ♡</b></p><button className="primary-btn" onClick={() => setLetter(false)}>Simpan harapan ini ✦</button></article></div>}
    </>}
  </main>;
}
