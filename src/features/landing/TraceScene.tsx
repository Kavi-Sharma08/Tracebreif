import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { cn } from '../../lib/utils';

type CardStatus = 'Confirmed' | 'Unclear' | 'Missing';

interface CardSpec {
  id: number;
  title: string;
  status: CardStatus;
  sourceLineIndex: number | null; // 0..3 for lines 1..4, null for Nowhere
  answer: string;
  explanation: string;
}

const CARDS: ReadonlyArray<CardSpec> = [
  {
    id: 0,
    title: 'Bakery website',
    status: 'Confirmed',
    sourceLineIndex: 1, // Line 2
    answer: '',
    explanation: 'Confirmed: the client wrote "for my bakery".',
  },
  {
    id: 1,
    title: 'Online cake orders',
    status: 'Confirmed',
    sourceLineIndex: 2, // Line 3
    answer: '',
    explanation: 'Confirmed: the client wrote "Customers order cakes online".',
  },
  {
    id: 2,
    title: '"Modern" style?',
    status: 'Unclear',
    sourceLineIndex: 0, // Line 1
    answer: 'Clean, simple style.',
    explanation:
      'Unclear: "modern" means different things. Ask: which website style do you like?',
  },
  {
    id: 3,
    title: '"Quickly" = ?',
    status: 'Unclear',
    sourceLineIndex: 3, // Line 4
    answer: 'Live by 10 Feb.',
    explanation:
      'Unclear: "quickly" is not a date. Ask: by when must it be live?',
  },
  {
    id: 4,
    title: 'Payment method?',
    status: 'Missing',
    sourceLineIndex: null, // Nowhere
    answer: 'Pay on pickup.',
    explanation:
      'Missing: payment was never mentioned. Ask: pay online or on pickup?',
  },
];

const STAGES = [
  { id: 'paste', label: '1 · Paste', time: 0 },
  { id: 'trace', label: '2 · Trace', time: 1.2 },
  { id: 'review', label: '3 · Review', time: 7 },
  { id: 'answers', label: '4 · Client answers', time: 9 },
] as const;

const STATUS_COLORS: Record<CardStatus, string> = {
  Confirmed: '#2dd4bf',
  Unclear: '#fbbf24',
  Missing: '#fb7185',
};

const UNSCANNED_COLOR = '#cbd5e1';
const LOOP_DURATION = 15;
const DEFAULT_HELPER = 'Tap a card to see why it got its colour.';
const CAPTION_TEXT =
  "Threads lead back to the client's words. A card with no thread was never said.";

function easeInOut(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 2 * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
}

function getStageForTime(t: number): (typeof STAGES)[number]['id'] {
  if (t < 1.2) return 'paste';
  if (t < 7) return 'trace';
  if (t < 9) return 'review';
  return 'answers';
}

function createCanvasTexture(
  logicalWidth: number,
  logicalHeight: number,
  anisotropy: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const dpr =
    typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 2;
  const scale = Math.max(2, Math.min(dpr, 3));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalWidth * scale);
  canvas.height = Math.round(logicalHeight * scale);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(scale, scale);
    draw(ctx, logicalWidth, logicalHeight);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createChatTexture(anisotropy: number): THREE.CanvasTexture {
  return createCanvasTexture(512, 440, anisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#dcf8e6';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(6, 95, 70, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#065f46';
    ctx.font = '700 26px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('CLIENT MESSAGE', 32, 52);

    ctx.strokeStyle = 'rgba(6, 95, 70, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(32, 74);
    ctx.lineTo(w - 32, 74);
    ctx.stroke();

    const lines = [
      'I need a modern website',
      'for my bakery.',
      'Customers order cakes online.',
      'Need it quickly.',
    ];
    ctx.fillStyle = '#020617';
    ctx.font = '600 32px "Inter", "Segoe UI", system-ui, sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 32, 142 + idx * 74, w - 64);
    });
  });
}

function createBriefTexture(anisotropy: number): THREE.CanvasTexture {
  return createCanvasTexture(512, 720, anisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#16213f';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#2dd4bf';
    ctx.font = '700 28px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('PROJECT BRIEF', 32, 56);

    ctx.strokeStyle = 'rgba(250, 248, 245, 0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(32, 82);
    ctx.lineTo(w - 32, 82);
    ctx.stroke();
  });
}

function createLabelTexture(
  text: string,
  anisotropy: number,
): THREE.CanvasTexture {
  return createCanvasTexture(320, 80, anisotropy, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#5eead4';
    ctx.font = '700 36px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
  });
}

function createStampTexture(anisotropy: number): THREE.CanvasTexture {
  return createCanvasTexture(420, 96, anisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 30px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓ SCOPE AGREED', w / 2, h / 2);
  });
}

const STATUS_BADGES: Record<string, string> = {
  Confirmed: '✓ CONFIRMED',
  Unclear: '? UNCLEAR',
  Missing: '! MISSING',
  'Pending scan': '• PENDING SCAN',
  'Client answered': '✓ CLIENT ANSWERED',
};

function createCardFaceTexture(
  title: string,
  statusLabel: string,
  bgHex: string,
  anisotropy: number,
): THREE.CanvasTexture {
  return createCanvasTexture(480, 112, anisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#0b132b';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 18, h);

    ctx.strokeStyle = bgHex;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(title, 34, 46, w - 58);

    const badge = STATUS_BADGES[statusLabel] ?? statusLabel.toUpperCase();
    ctx.fillStyle = bgHex;
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(badge, 34, 84, w - 58);
  });
}

function getInitialReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function getInitialWebGLFailed(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }
  try {
    const canvas = document.createElement('canvas');
    return !(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return true;
  }
}

export function TraceScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(getInitialWebGLFailed);
  const [activeStage, setActiveStage] = useState<(typeof STAGES)[number]['id']>(
    () => (getInitialReducedMotion() ? 'answers' : 'paste'),
  );
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);

  const simTimeRef = useRef<number>(getInitialReducedMotion() ? 14.5 : 0);
  const pausedRef = useRef<boolean>(false);
  const selectedIdRef = useRef<number | null>(null);
  const reducedMotionRef = useRef<boolean>(getInitialReducedMotion());

  useEffect(() => {
    selectedIdRef.current = selectedCardId;
  }, [selectedCardId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = getInitialReducedMotion();
    reducedMotionRef.current = prefersReduced;
    if (prefersReduced) {
      simTimeRef.current = 14.5;
    }

    if (webglFailed) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    const directional = new THREE.DirectionalLight(0xffffff, 0.7);
    directional.position.set(-3, 5, 6);
    scene.add(ambient, directional);

    // Background ~200 dots
    const dotCount = 200;
    const dotPositions = new Float32Array(dotCount * 3);
    for (let i = 0; i < dotCount; i++) {
      const a = (i * 137.5 * Math.PI) / 180;
      const r = 3.5 + (i % 9) * 0.85;
      dotPositions[i * 3] = Math.cos(a) * r;
      dotPositions[i * 3 + 1] = ((i % 13) - 6) * 0.65;
      dotPositions[i * 3 + 2] = -2.5 - (i % 5) * 0.8;
    }
    const dotGeo = track(new THREE.BufferGeometry());
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
    const dotMat = track(
      new THREE.PointsMaterial({
        color: 0x2dd4bf,
        size: 0.045,
        transparent: true,
        opacity: 0.38,
      }),
    );
    scene.add(new THREE.Points(dotGeo, dotMat));

    // Chat card (left)
    const chatGeo = track(new THREE.BoxGeometry(3.5, 3, 0.18));
    const chatTex = track(createChatTexture(maxAnisotropy));
    const chatFrontMat = track(
      new THREE.MeshStandardMaterial({
        map: chatTex,
        emissive: 0xffffff,
        emissiveMap: chatTex,
        emissiveIntensity: 0.25,
        roughness: 0.85,
        metalness: 0,
      }),
    );
    const chatSideMat = track(
      new THREE.MeshStandardMaterial({ color: '#c4ebd3' }),
    );
    const chatMesh = new THREE.Mesh(chatGeo, [
      chatSideMat,
      chatSideMat,
      chatSideMat,
      chatSideMat,
      chatFrontMat,
      chatSideMat,
    ]);
    chatMesh.position.set(-4.1, 0, 0);
    rootGroup.add(chatMesh);

    // Scanner (centre)
    const scannerGroup = new THREE.Group();
    rootGroup.add(scannerGroup);

    const torusGeo = track(new THREE.TorusGeometry(2.15, 0.07, 16, 64));
    const torusMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x0d9488,
        emissiveIntensity: 0.75,
      }),
    );
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    torusMesh.rotation.y = 1.15;
    scannerGroup.add(torusMesh);

    const outerRingGeo = track(new THREE.RingGeometry(2.38, 2.42, 64));
    const outerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      }),
    );
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    scannerGroup.add(outerRingMesh);

    const beamGeo = track(new THREE.PlaneGeometry(3.6, 0.05));
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
      }),
    );
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    scannerGroup.add(beamMesh);

    const scannerLabelGeo = track(new THREE.PlaneGeometry(2.2, 0.55));
    const scannerLabelTex = track(
      createLabelTexture('TraceBrief', maxAnisotropy),
    );
    const scannerLabelMat = track(
      new THREE.MeshBasicMaterial({
        map: scannerLabelTex,
        transparent: true,
      }),
    );
    const scannerLabelMesh = new THREE.Mesh(scannerLabelGeo, scannerLabelMat);
    scannerLabelMesh.position.set(0, 2.65, 0);
    scannerGroup.add(scannerLabelMesh);

    // Brief board (right)
    const briefGeo = track(new THREE.BoxGeometry(3.5, 4.9, 0.16));
    const briefTex = track(createBriefTexture(maxAnisotropy));
    const briefFrontMat = track(
      new THREE.MeshStandardMaterial({
        map: briefTex,
        emissive: 0xffffff,
        emissiveMap: briefTex,
        emissiveIntensity: 0.25,
        roughness: 0.85,
        metalness: 0,
      }),
    );
    const briefSideMat = track(
      new THREE.MeshStandardMaterial({ color: '#0f172a' }),
    );
    const briefMesh = new THREE.Mesh(briefGeo, [
      briefSideMat,
      briefSideMat,
      briefSideMat,
      briefSideMat,
      briefFrontMat,
      briefSideMat,
    ]);
    briefMesh.position.set(4.1, 0, 0);
    rootGroup.add(briefMesh);

    // Stamp ("✓ SCOPE AGREED")
    const stampGeo = track(new THREE.PlaneGeometry(2.7, 0.62));
    const stampTex = track(createStampTexture(maxAnisotropy));
    const stampMat = track(
      new THREE.MeshBasicMaterial({
        map: stampTex,
        transparent: true,
        opacity: 0,
      }),
    );
    const stampMesh = new THREE.Mesh(stampGeo, stampMat);
    stampMesh.position.set(4.1, -1.95, 0.22);
    rootGroup.add(stampMesh);

    // Five requirement cards + source threads
    const cardGeo = track(new THREE.BoxGeometry(3, 0.58, 0.14));
    const cardSideMat = track(
      new THREE.MeshStandardMaterial({ color: '#1e293b' }),
    );

    const cardEntries = CARDS.map((spec, idx) => {
      const greyTex = track(
        createCardFaceTexture(
          spec.title,
          'Pending scan',
          UNSCANNED_COLOR,
          maxAnisotropy,
        ),
      );
      const statusTex = track(
        createCardFaceTexture(
          spec.title,
          spec.status,
          STATUS_COLORS[spec.status],
          maxAnisotropy,
        ),
      );
      const answeredTex = spec.answer
        ? track(
            createCardFaceTexture(
              spec.answer,
              'Client answered',
              STATUS_COLORS.Confirmed,
              maxAnisotropy,
            ),
          )
        : statusTex;

      const frontMat = track(
        new THREE.MeshStandardMaterial({
          map: greyTex,
          emissive: 0xffffff,
          emissiveMap: greyTex,
          emissiveIntensity: 0.3,
          roughness: 0.85,
          metalness: 0,
        }),
      );
      const mesh = new THREE.Mesh(cardGeo, [
        cardSideMat,
        cardSideMat,
        cardSideMat,
        cardSideMat,
        frontMat,
        cardSideMat,
      ]);
      mesh.userData = { cardId: spec.id };
      rootGroup.add(mesh);

      let threadLine: THREE.Line | null = null;
      let threadGeo: THREE.BufferGeometry | null = null;
      if (spec.sourceLineIndex !== null) {
        threadGeo = track(new THREE.BufferGeometry());
        threadGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array(6), 3),
        );
        const threadMat = track(
          new THREE.LineBasicMaterial({
            color: STATUS_COLORS[spec.status],
            transparent: true,
            opacity: 0.55,
          }),
        );
        threadLine = new THREE.Line(threadGeo, threadMat);
        rootGroup.add(threadLine);
      }

      return {
        spec,
        idx,
        slotY: 1.45 - idx * 0.68,
        mesh,
        frontMat,
        greyTex,
        statusTex,
        answeredTex,
        threadLine,
        threadGeo,
      };
    });

    // Resize handling — fit full horizontal (-5.85..5.85) and vertical (-2.45..2.93) bounds with margin
    const SCENE_HALF_WIDTH = 6.65;
    const SCENE_HALF_HEIGHT = 3.35;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(35 / 2));

    const updateSize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      const aspect = Math.max(0.45, w / h);
      const distX = SCENE_HALF_WIDTH / (tanHalfFov * aspect);
      const distY = SCENE_HALF_HEIGHT / tanHalfFov;
      camera.aspect = aspect;
      camera.position.set(0, 0, Math.max(12, distX, distY));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Mouse tilt & click selection
    let targetTiltX = 0;
    let targetTiltY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      targetTiltY = nx * 0.1;
      targetTiltX = -ny * 0.06;

      pointer.set(nx, ny);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cardEntries.map((c) => c.mesh),
        false,
      );
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'auto';
    };

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointer.set(nx, ny);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cardEntries.map((c) => c.mesh),
        false,
      );

      if (hits.length > 0) {
        const hitId = hits[0].object.userData.cardId as number;
        pausedRef.current = true;
        setSelectedCardId(hitId);
      } else {
        pausedRef.current = false;
        setSelectedCardId(null);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    const updateSceneAtTime = (t: number) => {
      // 0–1s: Client message slides in
      const chatIn = easeInOut(Math.min(1, t / 1));
      chatMesh.position.x = -6.2 + chatIn * 2.1;

      // Scanner rings & beam
      outerRingMesh.rotation.z = t * 0.45;
      beamMesh.position.y = Math.sin(t * 2.2) * 1.45;

      // Update cards
      const flipTargets = [2, 3, 4];
      cardEntries.forEach((entry) => {
        const { spec, idx, slotY, mesh, frontMat, greyTex, statusTex, answeredTex, threadLine, threadGeo } =
          entry;
        const launchTime = 1.2 + idx * 0.9;
        const rawProgress = (t - launchTime) / 2.0;

        if (rawProgress <= 0) {
          mesh.visible = false;
          if (threadLine) threadLine.visible = false;
          return;
        }

        mesh.visible = true;
        const progress = easeInOut(Math.min(1, rawProgress));
        const scaleBase = 0.35 + progress * 0.65;
        const selectedBoost = selectedIdRef.current === spec.id ? 1.15 : 1;
        mesh.scale.setScalar(scaleBase * selectedBoost);

        const sourceY =
          spec.sourceLineIndex !== null
            ? 0.55 - spec.sourceLineIndex * 0.45
            : slotY * 0.5;
        const p0 = new THREE.Vector3(
          spec.sourceLineIndex !== null ? -3.2 : 0,
          sourceY,
          spec.sourceLineIndex !== null ? 0.2 : 1.6,
        );
        const p1 = new THREE.Vector3(0, slotY * 0.5, 1.6);
        const p2 = new THREE.Vector3(4.1, slotY, 0.18);

        const oneMinus = 1 - progress;
        const pos = new THREE.Vector3()
          .addScaledVector(p0, oneMinus * oneMinus)
          .addScaledVector(p1, 2 * oneMinus * progress)
          .addScaledVector(p2, progress * progress);
        mesh.position.copy(pos);

        // Flip animation for Unclear/Missing starting at 9s
        const flipIdx = flipTargets.indexOf(spec.id);
        let flipProgress = 0;
        if (flipIdx !== -1 && t >= 9 + flipIdx * 0.7) {
          flipProgress = Math.min(1, (t - (9 + flipIdx * 0.7)) / 0.8);
        }
        mesh.rotation.y = easeInOut(flipProgress) * Math.PI * 2;

        // Card texture by scan / flip state
        if (flipProgress >= 0.5 && spec.answer) {
          if (frontMat.map !== answeredTex) {
            frontMat.map = answeredTex;
            frontMat.emissiveMap = answeredTex;
            frontMat.needsUpdate = true;
          }
        } else if (progress >= 0.5) {
          if (frontMat.map !== statusTex) {
            frontMat.map = statusTex;
            frontMat.emissiveMap = statusTex;
            frontMat.needsUpdate = true;
          }
        } else if (frontMat.map !== greyTex) {
          frontMat.map = greyTex;
          frontMat.emissiveMap = greyTex;
          frontMat.needsUpdate = true;
        }

        // Source thread
        if (threadLine && threadGeo && spec.sourceLineIndex !== null) {
          threadLine.visible = true;
          const attr = threadGeo.getAttribute('position') as THREE.BufferAttribute;
          attr.setXYZ(0, chatMesh.position.x + 1.45, sourceY, 0.14);
          attr.setXYZ(1, pos.x - 1.35 * scaleBase, pos.y, pos.z);
          attr.needsUpdate = true;
        }
      });

      // 11.6s: Drop "✓ SCOPE AGREED" stamp
      if (t >= 11.6) {
        const stampP = easeInOut(Math.min(1, (t - 11.6) / 0.55));
        stampMat.opacity = stampP;
        stampMesh.position.y = -1.95 + (1 - stampP) * 0.35;
      } else {
        stampMat.opacity = 0;
      }
    };

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;

      if (!pausedRef.current && !reducedMotionRef.current) {
        simTimeRef.current = (simTimeRef.current + dt) % LOOP_DURATION;
        setActiveStage(getStageForTime(simTimeRef.current));
      }

      rootGroup.rotation.x += (targetTiltX - rootGroup.rotation.x) * 0.08;
      rootGroup.rotation.y += (targetTiltY - rootGroup.rotation.y) * 0.08;

      updateSceneAtTime(simTimeRef.current);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    updateSceneAtTime(simTimeRef.current);
    renderer.render(scene, camera);

    if (!reducedMotionRef.current) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglFailed]);

  const handleStageJump = (stage: (typeof STAGES)[number]) => {
    simTimeRef.current = stage.time;
    pausedRef.current = false;
    setSelectedCardId(null);
    setActiveStage(stage.id);
  };

  const selectedCard =
    selectedCardId !== null
      ? CARDS.find((c) => c.id === selectedCardId) ?? null
      : null;

  return (
    <div className="space-y-3">
      <div
        ref={mountRef}
        aria-label="TraceScene interactive workflow visualization"
        className="relative h-[360px] w-full overflow-hidden rounded-lg border border-slate-700/60 bg-[#0b1228] sm:h-[460px] lg:h-[520px]"
      >
        {webglFailed && (
          <div className="flex h-full w-full items-center justify-center px-6 text-center">
            <p className="font-mono text-sm text-accent-mint">
              Paste → Trace → Review → Client answers
            </p>
          </div>
        )}
      </div>

      {/* Stage controls */}
      <div
        role="group"
        aria-label="TraceScene workflow stages"
        className="flex flex-wrap gap-2"
      >
        {STAGES.map((stage) => {
          const isActive = activeStage === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleStageJump(stage)}
              className={cn(
                'rounded border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-mint',
                isActive
                  ? 'border-accent-mint bg-accent text-white'
                  : 'border-white/15 bg-navy/80 text-surface/75 hover:border-white/35 hover:text-surface',
              )}
            >
              {stage.label}
            </button>
          );
        })}
      </div>

      {/* Card explanation & caption */}
      <div className="rounded-md border border-white/10 bg-navy/70 px-4 py-3 text-xs">
        <p className="font-medium text-surface">
          {selectedCard ? selectedCard.explanation : DEFAULT_HELPER}
        </p>
        <p className="mt-1 font-mono text-[11px] text-surface/65">
          {CAPTION_TEXT}
        </p>
      </div>
    </div>
  );
}
