// === GAME STATE ===
const state = {
  cycle: 1,
  rewinds: 0,
  crimsonShards: 0,
  outfit: 'astral',
  sceneIndex: 0,
  transformSpin: 0
};

// === 4-ARC STORY SCENES (Starter Sample — Easily Expandable!) ===
const SCENES = [
  {
    speaker: "Meeka & Arlo",
    chapter: "Arc 1 • Ch. 1 (Wall Memoria)",
    text: "Awakening beside Wall Memoria, Meeka's red scarf glows toward a silent golden silhouette in the mist. 'Beyond the Dream Wall lies the ocean we promised to see...'",
    choices: [
      { label: "✨ Weave Origin Thread (+1 Crimson Shard)", action: () => advanceScene(1, true) },
      { label: "🧣 Doubt the Vision ('I'm just dreaming...')", action: () => badChoice() }
    ]
  },
  {
    speaker: "Sora, Coby & Milo",
    chapter: "Arc 1 • Ch. 3 (Cadet Village)",
    text: "Sora shares a warm golden honey-potato while Milo encourages Jude: 'You understand how weak people feel—that makes you a great leader!'",
    choices: [
      { label: "⚔️ Practice ODM Wind-Rigging (+1 Crimson Shard)", action: () => advanceScene(2, true) },
      { label: "🧹 Take Captain Lance's Cleaning Trial", action: () => startCleaningMinigame() }
    ]
  },
  {
    speaker: "Rainer & Bertie",
    chapter: "Arc 1 • Ch. 7 (Wall-Top Betrayal)",
    text: "Atop Wall Memoria, Rainer confesses with trembling eyes: 'Bertie and I cracked the Outer Wall... I'm the Armored Guardian, and he's the Colossal Guardian!'",
    choices: [
      { label: "✨ Transform & Purify With Aqua-Strike (+1 Shard)", action: () => { triggerTransform(); advanceScene(3, true); } },
      { label: "🧣 Hesitate in Shock (+3 Cycles)", action: () => badChoice() }
    ]
  },
  {
    speaker: "Eran & Meeka",
    chapter: "Arc 4 • Ch. 28 (From You, 2,000 Cycles Ago)",
    text: "With Mira's Starlight Freedom Gown complete, the 13-Cycle Curse shatters into cherry blossoms! The golden mist clears—revealing Eran smiling beside the giant oak tree.",
    choices: [
      { label: "💖 Celebrate Your Happy Ending!", action: () => showEnding() }
    ]
  }
];

// === THREE.JS 3D CHARACTER & STAGE SETUP ===
const canvas = document.getElementById("stage3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.35, 4.4);

// Soft Anime Studio Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffe4e6, 1.1);
dirLight.position.set(2, 4, 3);
scene.add(dirLight);

// 3D Character Group (Meeka Stylized 3D Avatar + Flowing Red Scarf + Orbiting Pet)
const avatarGroup = new THREE.Group();
scene.add(avatarGroup);

// Dress / Gown Cone
const dressGeo = new THREE.ConeGeometry(0.68, 1.45, 32);
const dressMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.35 });
const dressMesh = new THREE.Mesh(dressGeo, dressMat);
dressMesh.position.y = 0.72;
avatarGroup.add(dressMesh);

// Torso & Head
const headGeo = new THREE.SphereGeometry(0.32, 32, 32);
const skinMat = new THREE.MeshStandardMaterial({ color: 0xffedd5, roughness: 0.4 });
const headMesh = new THREE.Mesh(headGeo, skinMat);
headMesh.position.y = 1.72;
avatarGroup.add(headMesh);

// Hair Bob
const hairGeo = new THREE.SphereGeometry(0.345, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.62);
const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
const hairMesh = new THREE.Mesh(hairGeo, hairMat);
hairMesh.position.y = 1.75;
avatarGroup.add(hairMesh);

// Signature Red Scarf Ring + Flowing Tail
const scarfGeo = new THREE.TorusGeometry(0.24, 0.065, 16, 32);
const scarfMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 });
const scarfRing = new THREE.Mesh(scarfGeo, scarfMat);
scarfRing.rotation.x = Math.PI / 2;
scarfRing.position.y = 1.42;
avatarGroup.add(scarfRing);

const tailGeo = new THREE.BoxGeometry(0.14, 0.65, 0.04);
const scarfTail = new THREE.Mesh(tailGeo, scarfMat);
scarfTail.position.set(-0.22, 1.12, -0.15);
avatarGroup.add(scarfTail);

// Orbiting Companion Pet Spirit
const petGeo = new THREE.OctahedronGeometry(0.14, 1);
const petMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 });
const petMesh = new THREE.Mesh(petGeo, petMat);
scene.add(petMesh);

// Floating Starlight Ring for Transformations
const ringGeo = new THREE.TorusGeometry(1.05, 0.025, 16, 64);
const ringMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.75 });
const magicRing = new THREE.Mesh(ringGeo, ringMat);
magicRing.rotation.x = Math.PI / 2;
magicRing.position.y = 0.05;
avatarGroup.add(magicRing);

// Touch / Mouse Drag to Rotate 3D Character
let isDragging = false;
let prevX = 0;
window.addEventListener("pointerdown", (e) => { isDragging = true; prevX = e.clientX; });
window.addEventListener("pointerup", () => { isDragging = false; });
window.addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  const delta = e.clientX - prevX;
  avatarGroup.rotation.y += delta * 0.012;
  prevX = e.clientX;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 60fps 3D Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Gentle breathing & scarf wind sway
  avatarGroup.position.y = Math.sin(t * 2.2) * 0.04;
  scarfTail.rotation.z = Math.sin(t * 3.5) * 0.18 + 0.15;
  magicRing.rotation.z = t * 0.8;

  // Shining Nikki Transformation Spin
  if (state.transformSpin > 0) {
    avatarGroup.rotation.y += 0.18;
    magicRing.position.y = 0.2 + Math.sin(state.transformSpin) * 1.4;
    state.transformSpin -= 0.08;
    if (state.transformSpin <= 0) magicRing.position.y = 0.05;
  }

  // Orbiting Companion Pet
  petMesh.position.set(Math.cos(t * 1.8) * 1.05, 1.55 + Math.sin(t * 3) * 0.12, Math.sin(t * 1.8) * 1.05);
  petMesh.rotation.y = t * 2;

  renderer.render(scene, camera);
}
animate();

// === GAMEPLAY & UI FUNCTIONS ===
function updateHUD() {
  document.getElementById("hud-cycle").textContent = `🌙 Cycle ${state.cycle}/13`;
  document.getElementById("hud-rewinds").textContent = `🪞 Cracks ${state.rewinds}/3`;
  document.getElementById("hud-shards").textContent = `💎 Crimson ${state.crimsonShards}/8`;
}

function startGame() {
  document.getElementById("title-screen").classList.add("hidden");
  document.getElementById("dialogue-panel").classList.remove("hidden");
  renderScene();
}

function renderScene() {
  const s = SCENES[state.sceneIndex];
  document.getElementById("speaker-badge").textContent = s.speaker;
  document.getElementById("chapter-label").textContent = s.chapter;
  document.getElementById("dialogue-text").textContent = s.text;

  const box = document.getElementById("choices-container");
  box.innerHTML = "";
  s.choices.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "glass-btn";
    btn.textContent = c.label;
    btn.onclick = c.action;
    box.appendChild(btn);
  });
}

function advanceScene(nextIdx, addShard) {
  if (addShard) state.crimsonShards = Math.min(8, state.crimsonShards + 1);
  state.sceneIndex = nextIdx;
  updateHUD();
  renderScene();
}

function badChoice() {
  state.cycle += 3;
  updateHUD();
  if (state.cycle >= 13 || state.rewinds >= 3) {
    document.getElementById("speaker-badge").textContent = "Bad Ending • The Endless Hollow Loop";
    document.getElementById("dialogue-text").textContent = "The Dream Mirror shatters completely! You wake up in the rainy office—nobody remembers you, doomed to loop back to Cycle 1...";
    const box = document.getElementById("choices-container");
    box.innerHTML = `<button class="glass-btn primary" onclick="resetGame()">🔄 Break the Loop (Restart)</button>`;
    return;
  }
  document.getElementById("speaker-badge").textContent = "Memory Fog Surge!";
  document.getElementById("dialogue-text").textContent = `Doubt clouds the Dreamworld (+3 Cycles)! Shatter the mirror to rewind this choice? (Cracks: ${state.rewinds}/3)`;
  const box = document.getElementById("choices-container");
  box.innerHTML = `
    <button class="glass-btn primary" onclick="shatterRewind()">🪞 Shatter Mirror & Rewind</button>
    <button class="glass-btn" onclick="advanceScene(Math.min(SCENES.length - 1, state.sceneIndex + 1), false)">➡️ Push Forward</button>
  `;
}

function shatterRewind() {
  state.rewinds += 1;
  state.cycle = Math.max(1, state.cycle - 3);
  updateHUD();
  const mirror = document.getElementById("mirror-overlay");
  mirror.classList.remove("hidden");
  setTimeout(() => mirror.classList.add("hidden"), 900);
  renderScene();
}

function showEnding() {
  const isFlawless = state.rewinds === 0;
  if (isFlawless) equipOutfit("wedding");
  document.getElementById("speaker-badge").textContent = isFlawless ? "💖 Secret Flawless Wedding Ending!" : "🌸 Big Happy Ending!";
  document.getElementById("dialogue-text").textContent = isFlawless
    ? "With 0 Mirror Rewinds, Meeka and Eran unlock their True Freedom Wedding outfits under the giant oak tree by the sunny ocean!"
    : "Everyone wakes up free in the real world—Sora & Coby open their bakery, Arlo & Anika walk the shore, and Meeka reunites with Eran!";
  document.getElementById("choices-container").innerHTML = `<button class="glass-btn primary" onclick="resetGame()">✨ Play Again</button>`;
}

function resetGame() {
  state.cycle = 1;
  state.rewinds = 0;
  state.crimsonShards = 0;
  state.sceneIndex = 0;
  equipOutfit("astral");
  updateHUD();
  renderScene();
}

// === 3D TRANSFORMATION & WARDROBE ===
function triggerTransform() {
  state.transformSpin = Math.PI * 2;
}

function equipOutfit(type, cardEl) {
  state.outfit = type;
  if (cardEl) {
    document.querySelectorAll(".outfit-card").forEach((c) => c.classList.remove("active"));
    cardEl.classList.add("active");
  }
  const palette = {
    astral: { dress: 0x93c5fd, pet: 0x38bdf8 },
    wolf:   { dress: 0x818cf8, pet: 0xe2e8f0 },
    tiger:  { dress: 0xfbbf24, pet: 0xf59e0b },
    wedding:{ dress: 0xffffff, pet: 0xfde68a }
  }[type];

  dressMat.color.setHex(palette.dress);
  petMat.color.setHex(palette.pet);
  triggerTransform();
}

function openModal(id) { document.getElementById(id).classList.remove("hidden"); }
function closeModal(id) { document.getElementById(id).classList.add("hidden"); }

// === CAPTAIN LANCE'S CLEANING MINI-GAME ===
let cleanTimerId = null;
function startCleaningMinigame() {
  openModal("cleaning-modal");
  const arena = document.getElementById("clean-arena");
  arena.innerHTML = "";
  let cleaned = 0;
  let timeLeft = 12;
  document.getElementById("clean-count").textContent = `✨ Cleaned: 0 / 8`;
  document.getElementById("clean-timer").textContent = `⏱️ ${timeLeft}s`;
  document.getElementById("lance-quote").textContent = `"Tch. Tap every speck of Memory Fog before time runs out!"`;

  for (let i = 0; i < 8; i++) {
    const spot = document.createElement("div");
    spot.className = "dust-spot";
    spot.textContent = "🌫️";
    spot.style.left = `${8 + Math.random() * 76}%`;
    spot.style.top = `${8 + Math.random() * 68}%`;
    spot.onclick = () => {
      spot.remove();
      cleaned++;
      document.getElementById("clean-count").textContent = `✨ Cleaned: ${cleaned} / 8`;
      if (cleaned === 8) {
        clearInterval(cleanTimerId);
        document.getElementById("lance-quote").textContent = `"Hmph. Not completely terrible, rookie. (+1 Crimson Shard)"`;
        state.crimsonShards = Math.min(8, state.crimsonShards + 1);
        updateHUD();
      }
    };
    arena.appendChild(spot);
  }

  clearInterval(cleanTimerId);
  cleanTimerId = setInterval(() => {
    timeLeft--;
    document.getElementById("clean-timer").textContent = `⏱️ ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(cleanTimerId);
      if (cleaned < 8) {
        document.getElementById("lance-quote").textContent = `"Filthy! Scrub the barracks again!"`;
      }
    }
  }, 1000);
}
