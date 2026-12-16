import * as THREE from "three";

/** What each interactive part of the car reveals. */
export type PartId = "about" | "stack" | "projects";
export const PART_IDS: PartId[] = ["about", "stack", "projects"];

type Hinge = {
  pivot: THREE.Group;
  axis: "x" | "y";
  /** Rotation in radians when fully open. */
  open: number;
};

export type Hotspot = {
  id: PartId;
  /** Where the marker sits, in the scene's local space. */
  position: THREE.Vector3;
  /** Which way the panel faces; the marker hides when the camera is behind it. */
  normal: THREE.Vector3;
};

export type CarRig = {
  hinges: Record<PartId, Hinge[]>;
  spoiler: { group: THREE.Group; rest: THREE.Vector3; lift: number } | null;
  hotspots: Hotspot[];
};

/**
 * Node-name fragments for each moving part of porsche.glb. three.js strips ":"
 * from node names when loading, so "S:SK_Door_FL" arrives as "SSK_Door_FL".
 */
const PART_NODES = {
  doorL: ["SK_Door_FL", "Ani_Door_FL"],
  doorR: ["SK_Door_FR", "Ani_Door_FR"],
  hood: ["SK_Hood"],
  lid: ["SK_Trunk", "Skinbone053"],
  spoiler: ["SK_Spoiler"],
};

/** The top-most nodes whose names contain one of `fragments`. */
function findPart(scene: THREE.Object3D, fragments: string[]) {
  const matches = (o: THREE.Object3D | null) =>
    !!o && fragments.some((f) => o.name.includes(f));
  const found: THREE.Object3D[] = [];
  scene.traverse((o) => {
    if (matches(o) && !matches(o.parent)) found.push(o);
  });
  return found;
}

/** Bounding box of `objects` in `scene`'s local space. */
function localBox(scene: THREE.Object3D, objects: THREE.Object3D[]) {
  const box = new THREE.Box3();
  for (const o of objects) box.expandByObject(o);
  return box.applyMatrix4(scene.matrixWorld.clone().invert());
}

/** Re-parent `objects` under a new group placed at `hinge`, keeping them where they are. */
function hingeAt(
  scene: THREE.Object3D,
  objects: THREE.Object3D[],
  hinge: THREE.Vector3
) {
  const pivot = new THREE.Group();
  pivot.position.copy(hinge);
  scene.add(pivot);
  pivot.updateMatrixWorld(true);
  for (const o of objects) pivot.attach(o);
  return pivot;
}

/**
 * Splits the doors, hood, rear lid and spoiler of porsche.glb onto pivots at
 * their hinges, so they can swing open. The model's nose points to +Z, with +X
 * on the driver's (left) side. Runs once per loaded scene.
 */
export function buildRig(scene: THREE.Object3D): CarRig {
  if (scene.userData.rig) return scene.userData.rig as CarRig;
  scene.updateMatrixWorld(true);

  const doorL = findPart(scene, PART_NODES.doorL);
  const doorR = findPart(scene, PART_NODES.doorR);
  const hood = findPart(scene, PART_NODES.hood);
  const lid = findPart(scene, PART_NODES.lid);
  const spoilerNodes = findPart(scene, PART_NODES.spoiler);

  // Measure everything before re-parenting anything.
  const carBox = localBox(scene, [scene]);
  const carLength = carBox.max.z - carBox.min.z;
  const bL = localBox(scene, doorL);
  const bR = localBox(scene, doorR);
  const bHood = localBox(scene, hood);
  const bLid = localBox(scene, lid);
  const bSpoiler = localBox(scene, spoilerNodes);
  const mid = (b: THREE.Box3) => b.getCenter(new THREE.Vector3());

  const hotspots: Hotspot[] = [];
  const hinges: CarRig["hinges"] = { about: [], stack: [], projects: [] };

  // Doors hinge on their front edge and swing outwards.
  if (doorL.length) {
    hinges.about.push({
      pivot: hingeAt(scene, doorL, new THREE.Vector3(bL.max.x, mid(bL).y, bL.max.z)),
      axis: "y",
      open: -1.05,
    });
    hotspots.push({
      id: "about",
      position: new THREE.Vector3(bL.max.x, mid(bL).y, mid(bL).z),
      normal: new THREE.Vector3(1, 0, 0),
    });
  }
  if (doorR.length) {
    hinges.about.push({
      pivot: hingeAt(scene, doorR, new THREE.Vector3(bR.min.x, mid(bR).y, bR.max.z)),
      axis: "y",
      open: 1.05,
    });
    hotspots.push({
      id: "about",
      position: new THREE.Vector3(bR.min.x, mid(bR).y, mid(bR).z),
      normal: new THREE.Vector3(-1, 0, 0),
    });
  }

  // The front hood hinges by the windscreen and lifts at the nose.
  if (hood.length) {
    hinges.stack.push({
      pivot: hingeAt(scene, hood, new THREE.Vector3(0, bHood.max.y, bHood.min.z)),
      axis: "x",
      open: -0.8,
    });
    hotspots.push({
      id: "stack",
      position: new THREE.Vector3(0, bHood.max.y, mid(bHood).z),
      normal: new THREE.Vector3(0, 1, 0.6).normalize(),
    });
  }

  // The spoiler rides on the rear lid, so it is grouped first and then
  // attached to the lid's pivot.
  let spoiler: CarRig["spoiler"] = null;
  if (spoilerNodes.length) {
    const group = hingeAt(scene, spoilerNodes, mid(bSpoiler));
    spoiler = { group, rest: group.position.clone(), lift: carLength * 0.03 };
  }

  // The rear lid hinges by the rear window and lifts at the tail. In this model
  // it is one long panel reaching back from the seats, so it opens only a little.
  if (lid.length) {
    const pivot = hingeAt(scene, lid, new THREE.Vector3(0, bLid.max.y, bLid.max.z));
    if (spoiler) {
      pivot.attach(spoiler.group);
      spoiler.rest.copy(spoiler.group.position);
    }
    hinges.projects.push({ pivot, axis: "x", open: 0.55 });
    hotspots.push({
      id: "projects",
      position: new THREE.Vector3(0, bLid.max.y, mid(bLid).z),
      normal: new THREE.Vector3(0, 1, -0.6).normalize(),
    });
  }

  const rig: CarRig = { hinges, spoiler, hotspots };
  scene.userData.rig = rig;
  return rig;
}
