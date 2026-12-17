"use client";

import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n/provider";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  SpotLight,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import clsx from "clsx";
import { useTheme } from "next-themes";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import InfoCard from "./InfoCard";
import { buildRig, PART_IDS, type Hotspot, type PartId } from "./rig";

const MODEL_URL = "/porsche.glb";
/** Length the car is scaled to, in scene units. The model's nose points to +Z. */
const CAR_LENGTH = 4.5;
const CAMERA_START: [number, number, number] = [4.6, 1.7, 5.2];
const AUTO_ROTATE_SPEED = 0.15; // radians per second
/** How fast doors and lids swing (higher is snappier). */
const PART_SPEED = 3.5;

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

type CarLights = {
  front: THREE.MeshStandardMaterial[];
  rear: THREE.MeshStandardMaterial[];
};

/** Bounding box of `obj` in its own local space, whatever it is attached to. */
function ownBox(obj: THREE.Object3D) {
  obj.updateMatrixWorld(true);
  return new THREE.Box3()
    .setFromObject(obj)
    .applyMatrix4(obj.matrixWorld.clone().invert());
}

/** A pulsing dot on a part of the car; hidden while the camera is behind that panel. */
function HotspotMarker({
  hotspot,
  active,
  label,
  onSelect,
}: {
  hotspot: Hotspot;
  active: boolean;
  label: string;
  onSelect: (id: PartId) => void;
}) {
  const anchor = useRef<THREE.Group>(null);
  const button = useRef<HTMLButtonElement>(null);
  const toCamera = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    if (!anchor.current || !button.current) return;
    anchor.current.getWorldPosition(toCamera);
    toCamera.subVectors(camera.position, toCamera);
    const facing = hotspot.normal.dot(toCamera) > 0;
    button.current.style.opacity = facing ? "1" : "0";
    button.current.style.pointerEvents = facing ? "auto" : "none";
  });

  return (
    <group ref={anchor} position={hotspot.position}>
      {/* Html renders in its own React root: pass plain props, not context. */}
      <Html center zIndexRange={[10, 0]}>
        <button
          ref={button}
          type="button"
          aria-label={label}
          aria-pressed={active}
          // Html sits inside the element R3F listens on: without this, the
          // click would also reach Canvas.onPointerMissed and close the part.
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(hotspot.id);
          }}
          className="group relative flex h-6 w-6 items-center justify-center transition-opacity duration-300"
        >
          {!active && (
            <span className="absolute h-4 w-4 rounded-full bg-white/50 animate-ping motion-reduce:hidden" />
          )}
          <span
            className={clsx(
              "relative h-3 w-3 rounded-full border-2 border-white shadow-[0_0_8px_rgba(255,255,255,0.8)]",
              active ? "bg-white" : "bg-white/30"
            )}
          />
          <span className="pointer-events-none absolute left-7 whitespace-nowrap rounded-md bg-black/75 px-2 py-0.5 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {label}
          </span>
        </button>
      </Html>
    </group>
  );
}

function Car({
  onLights,
  open,
  spoilerUp,
  instant,
  onSelect,
}: {
  onLights: (lights: CarLights) => void;
  open: PartId | null;
  spoilerUp: boolean;
  instant: boolean;
  onSelect: (id: PartId) => void;
}) {
  const { t } = useI18n();
  const { scene } = useGLTF(MODEL_URL);
  const rig = useMemo(() => buildRig(scene), [scene]);

  // Fit the model to CAR_LENGTH, centered on the origin with its wheels on y = 0.
  // Measured in the scene's own space, so a remount (the scene is cached) gets
  // the same answer.
  const { scale, offset } = useMemo(() => {
    const box = ownBox(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = CAR_LENGTH / Math.max(size.x, size.z);
    return {
      scale: s,
      offset: [-center.x * s, -box.min.y * s, -center.z * s] as [number, number, number],
    };
  }, [scene]);

  // Split the light materials into front (headlights) and rear (tail lights),
  // each with its own material so they can glow in different colors.
  const lights = useMemo<CarLights>(() => {
    const centerZ = ownBox(scene).getCenter(new THREE.Vector3()).z;
    const toScene = scene.matrixWorld.clone().invert();
    const front: THREE.MeshStandardMaterial[] = [];
    const rear: THREE.MeshStandardMaterial[] = [];
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
      if (!mesh.isMesh || !mat?.name?.includes("Light")) return;
      const z = new THREE.Box3()
        .setFromObject(mesh)
        .applyMatrix4(toScene)
        .getCenter(new THREE.Vector3()).z;
      // Clone once; on a remount the mesh already has its own copy.
      const own = mat.userData.own ? mat : mat.clone();
      own.userData.own = true;
      // Glow with the light's own texture, so LED strips keep their shape.
      if (own.map) own.emissiveMap = own.map;
      own.emissiveIntensity = 0;
      // Lens glass glows softly over the LEDs instead of turning solid white.
      own.userData.glow = own.name.includes("Glass") ? 0.3 : 1;
      mesh.material = own;
      if (z > centerZ) {
        own.emissive.set("#ffffff");
        front.push(own);
      } else {
        own.emissive.set("#ff3b2f");
        rear.push(own);
      }
    });
    return { front, rear };
  }, [scene]);

  useEffect(() => onLights(lights), [lights, onLights]);

  // Swing the open part towards fully open and every other part shut.
  const progress = useRef<Record<PartId, number>>({ about: 0, stack: 0, projects: 0 });
  const spoilerLevel = useRef(0);
  useFrame((_, delta) => {
    const ease = (from: number, to: number) =>
      instant ? to : THREE.MathUtils.damp(from, to, PART_SPEED, delta);
    for (const id of PART_IDS) {
      const p = ease(progress.current[id], open === id ? 1 : 0);
      progress.current[id] = p;
      for (const h of rig.hinges[id]) h.pivot.rotation[h.axis] = h.open * p;
    }
    if (rig.spoiler) {
      const p = ease(spoilerLevel.current, spoilerUp ? 1 : 0);
      spoilerLevel.current = p;
      const { group, rest, lift } = rig.spoiler;
      group.position.set(rest.x, rest.y + lift * p, rest.z - lift * 0.4 * p);
    }
  });

  return (
    <group position={offset} scale={scale}>
      <primitive object={scene} scale={1} />
      {rig.hotspots.map((h, i) => (
        <HotspotMarker
          key={i}
          hotspot={h}
          active={open === h.id}
          label={t.garage.hint[h.id]}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

/**
 * Image-based lighting. Every light is neutral white in both themes, so the
 * paint keeps its color; night only dims the room and leaves white rim strips
 * that trace the silhouette, while the spotlight does the rest.
 */
function Studio({ night }: { night: boolean }) {
  return (
    // Remount on theme change: the environment map is rendered only once.
    <Environment key={night ? "night" : "day"} resolution={256}>
      {night ? (
        <>
          <Lightformer intensity={0.5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
          <Lightformer intensity={2.5} position={[-6, 0.8, 0]} rotation-y={Math.PI / 2} scale={[14, 0.25, 1]} />
          <Lightformer intensity={2.5} position={[6, 0.8, 0]} rotation-y={-Math.PI / 2} scale={[14, 0.25, 1]} />
          <Lightformer intensity={2} position={[0, 2.5, -7]} scale={[10, 0.25, 1]} />
          <Lightformer intensity={1.5} position={[0, 4, 6]} rotation-x={-Math.PI / 4} scale={[8, 0.2, 1]} />
        </>
      ) : (
        <>
          <Lightformer intensity={2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
          {[-6, -2, 2, 6].map((z) => (
            <Lightformer key={z} intensity={1.5} position={[0, 4, z]} rotation-x={Math.PI / 2} scale={[8, 0.6, 1]} />
          ))}
          <Lightformer intensity={1.2} position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} />
          <Lightformer intensity={1.2} position={[6, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} />
        </>
      )}
    </Environment>
  );
}

const SPOT_HEIGHT = 7;
const SPOT_INTENSITY = 380;
const BEAM_OPACITY = 0.5;
const HEADLIGHT_INTENSITY = 10;
const TAILLIGHT_INTENSITY = 6;

/** Seconds for the headlights and tail lights to come on after switching to night. */
const CAR_LIGHTS_ON = 0.25;
/** Seconds for the spotlight to fade in; it starts with the car lights but takes longer. */
const SPOT_FADE_IN = 1.6;

/** The car's own lights come on first, quickly. `t` is seconds since switching on. */
function carPowerAt(t: number) {
  return THREE.MathUtils.clamp(t / CAR_LIGHTS_ON, 0, 1);
}

/** Meanwhile the spotlight brightens slowly, easing in and out. */
function spotPowerAt(t: number) {
  return THREE.MathUtils.smootherstep(t, 0, SPOT_FADE_IN);
}

/** A floor that fades out at its edges, so the spotlight's pool blends into the page. */
function useFadingAlphaMap() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.5, "#777");
    g.addColorStop(1, "#000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

/**
 * Night-only showroom: an overhead spotlight with a visible beam and a pool of
 * light on the floor. Switching to night turns the headlights and tail lights on
 * first while the spotlight slowly fades in; switching to day turns it all off.
 */
function Showroom({
  night,
  instant,
  carLights,
}: {
  night: boolean;
  instant: boolean;
  carLights: CarLights | null;
}) {
  const spot = useRef<THREE.SpotLight>(null);
  const floor = useRef<THREE.MeshStandardMaterial>(null);
  const alphaMap = useFadingAlphaMap();
  const onAt = useRef<number | null>(null);
  const level = useRef({ spot: 0, car: 0 });

  useFrame(({ clock }, delta) => {
    const now = clock.elapsedTime;
    if (night) {
      if (onAt.current === null) onAt.current = now;
      const t = instant ? Infinity : now - onAt.current;
      level.current.spot = spotPowerAt(t);
      level.current.car = carPowerAt(t);
    } else {
      onAt.current = null;
      const step = instant ? 1 : delta * 5;
      level.current.spot = Math.max(0, level.current.spot - step);
      level.current.car = Math.max(0, level.current.car - step);
    }
    const { spot: sp, car: cp } = level.current;

    const light = spot.current;
    if (light) {
      light.intensity = SPOT_INTENSITY * sp;
      // drei's SpotLight draws its volumetric beam as a mesh child of the light.
      const beam = light.children.find((c) => (c as THREE.Mesh).isMesh) as
        | THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
        | undefined;
      if (beam) {
        beam.material.uniforms.opacity.value = BEAM_OPACITY * sp;
        beam.visible = sp > 0.001;
      }
    }
    if (floor.current) {
      floor.current.opacity = sp;
      floor.current.visible = sp > 0.001;
    }
    if (carLights) {
      for (const m of carLights.front)
        m.emissiveIntensity = HEADLIGHT_INTENSITY * m.userData.glow * cp;
      for (const m of carLights.rear)
        m.emissiveIntensity = TAILLIGHT_INTENSITY * m.userData.glow * cp;
    }
  });

  return (
    <>
      <SpotLight
        ref={spot}
        position={[0, SPOT_HEIGHT, 0]}
        angle={0.42}
        penumbra={0.55}
        distance={SPOT_HEIGHT + 2}
        attenuation={SPOT_HEIGHT}
        anglePower={4}
        radiusTop={0.12}
        intensity={0}
        opacity={0}
        color="#ffffff"
      />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.002}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial
          ref={floor}
          color="#5a5a5a"
          roughness={0.85}
          metalness={0}
          transparent
          opacity={0}
          alphaMap={alphaMap}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

/** Widen the lens on narrow (portrait-ish) canvases so the whole car fits. */
function ResponsiveFov() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = size.width / size.height < 1.4 ? 38 : 30;
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** Where the camera swings to (azimuth, radians from +Z towards +X) for each part. */
const FOCUS_ANGLE: Record<PartId, number> = {
  about: 1.35, // driver's side
  stack: 0.4, // front three-quarter, looking at the hood
  projects: 2.75, // rear three-quarter, looking at the engine lid
};
const FOCUS_SPEED = 3;

/** Step `from` towards `to` along the shorter way round the circle. */
function dampAngle(from: number, to: number, delta: number, instant: boolean) {
  const diff = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return instant ? from + diff : from + diff * (1 - Math.exp(-FOCUS_SPEED * delta));
}

/**
 * Orbits the car. Mouse users can drag (OrbitControls); on touch screens the
 * camera drives itself, since OrbitControls would block page scrolling. When a
 * part is open, the camera swings round to face it and stops auto-rotating.
 */
function CameraRig({
  finePointer,
  reduceMotion,
  focus,
}: {
  finePointer: boolean;
  reduceMotion: boolean;
  focus: PartId | null;
}) {
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const angle = useRef(Math.atan2(CAMERA_START[0], CAMERA_START[2]));
  const radius = Math.hypot(CAMERA_START[0], CAMERA_START[2]);
  // Desktop: swing once to the part, then hand control back to the user.
  const swinging = useRef(false);
  useEffect(() => {
    swinging.current = focus !== null;
  }, [focus]);

  useFrame(({ camera }, delta) => {
    const target = focus ? FOCUS_ANGLE[focus] : null;
    if (finePointer) {
      const c = controls.current;
      if (!c || target === null || !swinging.current) return;
      const from = c.getAzimuthalAngle();
      c.setAzimuthalAngle(dampAngle(from, target, delta, reduceMotion));
      if (Math.abs(Math.atan2(Math.sin(target - from), Math.cos(target - from))) < 0.005)
        swinging.current = false;
      return;
    }
    if (target !== null) angle.current = dampAngle(angle.current, target, delta, reduceMotion);
    else if (!reduceMotion) angle.current += delta * AUTO_ROTATE_SPEED;
    camera.position.set(
      radius * Math.sin(angle.current),
      CAMERA_START[1],
      radius * Math.cos(angle.current)
    );
    camera.lookAt(0, 0.5, 0);
  });

  if (!finePointer) return null;
  return (
    <OrbitControls
      ref={controls}
      target={[0, 0.5, 0]}
      autoRotate={!reduceMotion && focus === null}
      autoRotateSpeed={0.6}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={Math.PI / 3.2}
      maxPolarAngle={Math.PI / 2.1}
    />
  );
}

function Loader() {
  const { t } = useI18n();
  const { progress, active } = useProgress();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!active && progress === 100) setDone(true);
  }, [active, progress]);
  if (done) return null;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
      <Progress value={progress} className="w-40 h-1" />
      <p className="text-xs text-t-secondary">
        {t.home.loading3d} {Math.round(progress)}%
      </p>
    </div>
  );
}

export default function Garage() {
  const { resolvedTheme } = useTheme();
  const { t } = useI18n();
  const night = resolvedTheme !== "light";
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const finePointer = useMediaQuery("(pointer: fine)");
  const [carLights, setCarLights] = useState<CarLights | null>(null);
  const onLights = useCallback((l: CarLights) => setCarLights(l), []);

  // Which part of the car is open (and which card is showing).
  const [open, setOpen] = useState<PartId | null>(null);
  const toggle = useCallback(
    (id: PartId) => setOpen((cur) => (cur === id ? null : id)),
    []
  );
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);
  // The spoiler rises while the mouse is over the car.
  const [hovering, setHovering] = useState(false);

  // Stop rendering while the canvas is scrolled out of view.
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative flex flex-col items-center gap-1 w-full">
      <div
        ref={containerRef}
        className="relative w-full h-[280px] md:h-[400px]"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={() => setHovering(false)}
      >
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={[1, 1.75]}
          camera={{ position: CAMERA_START, fov: 30 }}
          gl={{ antialias: true, alpha: true }}
          onPointerMissed={close}
        >
          <ResponsiveFov />
          <Suspense fallback={null}>
            <Car
              onLights={onLights}
              open={open}
              // Up while the car is "awake", but folded when the lid it sits on opens.
              spoilerUp={(hovering || open !== null) && open !== "projects"}
              instant={reduceMotion}
              onSelect={toggle}
            />
            <Studio night={night} />
            <Showroom night={night} instant={reduceMotion} carLights={carLights} />
            <ContactShadows
              frames={1}
              position-y={0}
              scale={12}
              blur={2.4}
              far={2}
              opacity={night ? 0.9 : 0.55}
              resolution={512}
            />
          </Suspense>
          <CameraRig
            finePointer={finePointer}
            reduceMotion={reduceMotion}
            focus={open}
          />
        </Canvas>
        <Loader />
      </div>
      <p className="text-xs text-t-secondary opacity-70">
        {finePointer ? t.home.dragHint : t.home.tapHint}
      </p>
      {/* Below the car on phones, floating over its corner from md up. */}
      <InfoCard part={open} onClose={close} />
    </div>
  );
}

useGLTF.preload(MODEL_URL);
