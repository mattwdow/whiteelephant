import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BoardSnapshot, GAME_EVENTS, TOTAL_PLAYERS } from './data';

interface PlinthSceneProps {
  snapshot: BoardSnapshot;
  raveMode: boolean;
}

function makeNumberSprite(num: number): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  ctx.fillStyle = '#1b1b1f';
  ctx.beginPath();
  ctx.arc(64, 64, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#f8f4ec';
  ctx.font = 'bold 46px Manrope, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 64, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.05, 1.05, 1);
  return sprite;
}

function makeGiftLabelTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 96);

  const short = text.length > 22 ? text.slice(0, 20) + '…' : text;
  ctx.font = 'bold 28px Manrope, system-ui, -apple-system, sans-serif';
  const metrics = ctx.measureText(short);
  const w = Math.min(490, metrics.width + 28);
  const x = (512 - w) / 2;

  ctx.fillStyle = 'rgba(27, 27, 31, 0.88)';
  ctx.fillRect(x, 18, w, 54);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, 18, w, 54);

  ctx.fillStyle = '#f8f4ec';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(short, 256, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const PlinthScene: React.FC<PlinthSceneProps> = ({ snapshot, raveMode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const snapshotRef = useRef(snapshot);
  const raveRef = useRef(raveMode);
  const arcProgressRef = useRef(0);
  const lastStepRef = useRef(snapshot.step);

  snapshotRef.current = snapshot;
  raveRef.current = raveMode;

  if (snapshot.step !== lastStepRef.current) {
    lastStepRef.current = snapshot.step;
    arcProgressRef.current = 0;
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8f4ec');

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.position.set(0, 19.8, 28.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Post-processing bloom for Rave Mode
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      1.15,
      0.55,
      0.25
    );
    composer.addPass(bloomPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 12;
    controls.maxDistance = 48;

    // Lighting
    const ambient = new THREE.AmbientLight('#fff8eb', 0.85);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight('#fff5e0', 1.35);
    dirLight.position.set(12, 24, 14);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 65;
    const d = 18;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Orbiting neon point lights for Rave Mode
    const neonCyan = new THREE.PointLight('#00f5d4', 0, 32, 1.4);
    const neonMagenta = new THREE.PointLight('#ff006e', 0, 32, 1.4);
    scene.add(neonCyan, neonMagenta);

    // Circular architectural plinth
    const plinthGeo = new THREE.CylinderGeometry(14.5, 15.0, 1.2, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#efe7d6',
      roughness: 0.75,
      metalness: 0.05,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.6;
    plinth.receiveShadow = true;
    scene.add(plinth);

    // Gold trim ring
    const ringGeo = new THREE.TorusGeometry(14.5, 0.08, 12, 96);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      roughness: 0.35,
      metalness: 0.7,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    scene.add(ring);

    // Center festive tree/star emblem
    const centerGeo = new THREE.ConeGeometry(1.4, 3.4, 8);
    const centerMat = new THREE.MeshStandardMaterial({
      color: '#1b4332',
      roughness: 0.6,
    });
    const centerTree = new THREE.Mesh(centerGeo, centerMat);
    centerTree.position.y = 1.7;
    centerTree.castShadow = true;
    scene.add(centerTree);

    const starGeo = new THREE.OctahedronGeometry(0.45, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      emissive: '#d4af37',
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.2,
    });
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.y = 3.7;
    scene.add(star);

    // 42 Player Pedestals + Gift Boxes + Floating Gift Labels
    const radius = 12.0;
    const pedestals: THREE.Mesh[] = [];
    const giftBoxes: THREE.Mesh[] = [];
    const giftLabels: THREE.Sprite[] = [];
    const giftLabelNames: (string | null)[] = [];
    const labelTexCache = new Map<string, THREE.CanvasTexture>();
    const playerPositions: THREE.Vector3[] = [];

    const pedGeo = new THREE.CylinderGeometry(0.55, 0.62, 0.25, 24);
    const boxGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);

    for (let i = 1; i <= TOTAL_PLAYERS; i++) {
      const angle = ((i - 1) / TOTAL_PLAYERS) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      playerPositions.push(new THREE.Vector3(x, 0.7, z));

      const pedMat = new THREE.MeshStandardMaterial({
        color: '#2d3138',
        roughness: 0.6,
      });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.position.set(x, 0.125, z);
      ped.castShadow = true;
      ped.receiveShadow = true;
      scene.add(ped);
      pedestals.push(ped);

      const boxMat = new THREE.MeshStandardMaterial({
        color: '#9e2a2b',
        roughness: 0.4,
        metalness: 0.15,
      });
      const box = new THREE.Mesh(boxGeo, boxMat);
      box.position.set(x, 0.72, z);
      box.castShadow = true;
      box.scale.setScalar(0.001);
      scene.add(box);
      giftBoxes.push(box);

      const sprite = makeNumberSprite(i);
      sprite.position.set(x * 1.13, 0.45, z * 1.13);
      scene.add(sprite);

      const labelMat = new THREE.SpriteMaterial({ transparent: true, opacity: 0 });
      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.scale.set(3.2, 0.6, 1);
      labelSprite.position.set(x, 1.8, z);
      scene.add(labelSprite);
      giftLabels.push(labelSprite);
      giftLabelNames.push(null);
    }

    // Dynamic steal arc mesh + persistent ghost arcs + unwrap spokes
    let arcMesh: THREE.Mesh | null = null;
    let arcStepRendered = -1;
    let arcTotalIndices = 0;
    const ghostGroup = new THREE.Group();
    const spokeGroup = new THREE.Group();
    scene.add(ghostGroup, spokeGroup);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const snap = snapshotRef.current;
      const isRave = raveRef.current;

      // Stage background, plinth, and Rave Mode auto-orbit + neon lights
      scene.background = new THREE.Color(isRave ? '#05050a' : '#f8f4ec');
      plinthMat.color.set(isRave ? '#11111d' : '#efe7d6');
      ambient.intensity = isRave ? 0.35 : 0.85;
      controls.autoRotate = isRave;
      controls.autoRotateSpeed = 2.4;

      const beatPulse = Math.pow(Math.abs(Math.sin(t * 9.0)), 3);
      if (isRave) {
        neonCyan.position.set(Math.cos(t * 1.9) * 14, 5.5 + beatPulse * 2, Math.sin(t * 1.9) * 14);
        neonMagenta.position.set(Math.cos(t * 1.9 + Math.PI) * 14, 5.5 + beatPulse * 2, Math.sin(t * 1.9 + Math.PI) * 14);
        neonCyan.intensity = 18 + beatPulse * 28;
        neonMagenta.intensity = 18 + beatPulse * 28;
        ringMat.emissive.setHSL((t * 0.25) % 1, 1, 0.5);
        ringMat.emissiveIntensity = 0.8 + beatPulse * 1.2;
        star.scale.setScalar(1 + beatPulse * 0.45);
        centerMat.color.setHSL((t * 0.5) % 1, 1, 0.5);
        centerMat.emissive.setHSL((t * 0.5 + 0.15) % 1, 1, 0.5);
        centerMat.emissiveIntensity = 1.0 + beatPulse * 1.4;
        centerTree.scale.setScalar(1 + beatPulse * 0.22);
        centerTree.rotation.y = t * 2.5;
      } else {
        neonCyan.intensity = 0;
        neonMagenta.intensity = 0;
        ringMat.emissive.set('#000000');
        ringMat.emissiveIntensity = 0;
        star.scale.setScalar(1);
        centerMat.color.set('#1b4332');
        centerMat.emissive.set('#000000');
        centerMat.emissiveIntensity = 0;
        centerTree.scale.setScalar(1);
        centerTree.rotation.y = 0;
      }

      // Rotate center star
      star.rotation.y = t * (isRave ? 4.2 : 0.8);

      // Update 42 gift boxes with frame-rate-independent exponential damping
      const damp = 1 - Math.exp(-10 * dt);
      const shrinkDamp = 1 - Math.exp(-12 * dt);

      for (let i = 1; i <= TOTAL_PLAYERS; i++) {
        const idx = i - 1;
        const box = giftBoxes[idx];
        const ped = pedestals[idx];
        const boxMat = box.material as THREE.MeshStandardMaterial;
        const pedMat = ped.material as THREE.MeshStandardMaterial;

        const giftName = snap.players[i];
        const isActivePlayer = snap.currentEvent?.player === i;
        const isVictim = snap.currentEvent?.fromPlayer === i;

        if (giftName) {
          const giftInfo = snap.gifts[giftName];
          const steals = giftInfo?.steals ?? 0;
          const targetScale = 1 + Math.min(steals, 10) * 0.14;
          box.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), damp);
          const wave = isRave ? Math.sin(t * 7.2 - idx * 0.45) * 0.55 + beatPulse * 0.45 : 0;
          box.position.y = 0.72 + (targetScale - 1) * 0.4 + Math.max(0, wave);
          if (isRave) {
            box.rotation.y = t * 2.2 + idx * 0.3;
            box.rotation.x = Math.sin(t * 3.0 + idx) * 0.25;
          } else {
            box.rotation.y *= 0.9;
            box.rotation.x *= 0.9;
          }

          // Update floating gift label
          const label = giftLabels[idx];
          const labelMat = label.material as THREE.SpriteMaterial;
          if (giftLabelNames[idx] !== giftName) {
            giftLabelNames[idx] = giftName;
            let tex = labelTexCache.get(giftName);
            if (!tex) {
              tex = makeGiftLabelTexture(giftName);
              labelTexCache.set(giftName, tex);
            }
            labelMat.map = tex;
            labelMat.needsUpdate = true;
          }
          labelMat.opacity = 1;
          label.position.y = box.position.y + box.scale.y * 0.55 + 0.55;

          if (isRave) {
            const hue = ((t * 0.45 + idx / TOTAL_PLAYERS) % 1);
            boxMat.color.setHSL(hue, 1.0, 0.55);
            boxMat.emissive.setHSL(hue, 1.0, 0.45);
            boxMat.emissiveIntensity = 1.1 + beatPulse * 0.9;
          } else if (isActivePlayer) {
            boxMat.color.set('#d4af37');
            boxMat.emissive.set('#d4af37');
            boxMat.emissiveIntensity = 0.45;
          } else if (steals >= 5) {
            boxMat.color.set('#9e2a2b');
            boxMat.emissive.set('#9e2a2b');
            boxMat.emissiveIntensity = 0.25;
          } else if (steals >= 1) {
            boxMat.color.set('#c85a32');
            boxMat.emissive.set('#000000');
            boxMat.emissiveIntensity = 0;
          } else {
            boxMat.color.set('#1b4332');
            boxMat.emissive.set('#000000');
            boxMat.emissiveIntensity = 0;
          }
        } else {
          box.scale.lerp(new THREE.Vector3(0.001, 0.001, 0.001), shrinkDamp);
          (giftLabels[idx].material as THREE.SpriteMaterial).opacity = 0;
        }

        if (isActivePlayer) {
          pedMat.color.set('#d4af37');
        } else if (isVictim) {
          pedMat.color.set('#9e2a2b');
        } else {
          pedMat.color.set(isRave ? '#26263a' : '#2d3138');
        }
      }

      // Steal Arc
      arcProgressRef.current = Math.min(1, arcProgressRef.current + dt * 2.4);
      if (arcStepRendered !== snap.step) {
        arcStepRendered = snap.step;

        // Rebuild ghost arcs & unwrap spokes up to current step
        while (ghostGroup.children.length > 0) {
          const child = ghostGroup.children[0] as THREE.Mesh;
          ghostGroup.remove(child);
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
        while (spokeGroup.children.length > 0) {
          const child = spokeGroup.children[0] as THREE.Line;
          spokeGroup.remove(child);
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
        const ghostLimit = snap.currentEvent?.type === 'steal' ? snap.step - 1 : snap.step;
        for (let s = 0; s < snap.step; s++) {
          const pastEv = GAME_EVENTS[s];
          if (pastEv.type === 'unwrap') {
            const pPos = playerPositions[pastEv.player - 1];
            const isCurrentUnwrap = s === snap.step - 1;
            const spokeGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(0, 0.04, 0),
              new THREE.Vector3(pPos.x, 0.04, pPos.z),
            ]);
            const spokeMat = new THREE.LineBasicMaterial({
              color: isCurrentUnwrap ? '#d4af37' : isRave ? '#00f5d4' : '#1b4332',
              transparent: true,
              opacity: isCurrentUnwrap ? 0.95 : 0.35,
            });
            spokeGroup.add(new THREE.Line(spokeGeo, spokeMat));
          } else if (s < ghostLimit && pastEv.type === 'steal' && pastEv.fromPlayer) {
            const gFrom = playerPositions[pastEv.fromPlayer - 1];
            const gTo = playerPositions[pastEv.player - 1];
            const gMid = gFrom.clone().add(gTo).multiplyScalar(0.5);
            gMid.y = 5.5 + gFrom.distanceTo(gTo) * 0.22;
            const gCurve = new THREE.QuadraticBezierCurve3(gFrom, gMid, gTo);
            const gGeo = new THREE.TubeGeometry(gCurve, 28, 0.045, 6, false);
            const gMat = new THREE.MeshStandardMaterial({
              color: isRave ? '#00f5d4' : '#d4af37',
              emissive: isRave ? '#00f5d4' : '#9e2a2b',
              emissiveIntensity: 0.25,
              transparent: true,
              opacity: 0.22,
              depthWrite: false,
            });
            ghostGroup.add(new THREE.Mesh(gGeo, gMat));
          }
        }

        if (arcMesh) {
          scene.remove(arcMesh);
          arcMesh.geometry.dispose();
          (arcMesh.material as THREE.Material).dispose();
          arcMesh = null;
        }

        if (snap.currentEvent?.type === 'steal' && snap.currentEvent.fromPlayer) {
          const fromPos = playerPositions[snap.currentEvent.fromPlayer - 1];
          const toPos = playerPositions[snap.currentEvent.player - 1];
          const mid = fromPos.clone().add(toPos).multiplyScalar(0.5);
          mid.y = 5.5 + fromPos.distanceTo(toPos) * 0.22;

          const curve = new THREE.QuadraticBezierCurve3(fromPos, mid, toPos);
          const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.14, 8, false);
          arcTotalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
          tubeGeo.setDrawRange(0, 0);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: isRave ? '#00f5d4' : '#9e2a2b',
            emissive: isRave ? '#00f5d4' : '#d4af37',
            emissiveIntensity: 0.65,
            roughness: 0.2,
          });
          arcMesh = new THREE.Mesh(tubeGeo, tubeMat);
          scene.add(arcMesh);
        }
      }

      if (arcMesh) {
        const eased = 1 - Math.pow(1 - arcProgressRef.current, 3);
        arcMesh.geometry.setDrawRange(0, Math.floor(arcTotalIndices * eased));
        if (isRave) {
          const mat = arcMesh.material as THREE.MeshStandardMaterial;
          mat.color.setHSL((t * 0.6) % 1, 1, 0.6);
          mat.emissive.setHSL((t * 0.6) % 1, 1, 0.5);
        }
      }

      if (isRave) {
        ghostGroup.children.forEach((child, idx) => {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          const hue = (t * 0.3 + idx * 0.05) % 1;
          mat.color.setHSL(hue, 1, 0.6);
          mat.emissive.setHSL(hue, 1, 0.5);
          mat.emissiveIntensity = 0.6 + beatPulse * 0.8;
          mat.opacity = 0.22 + beatPulse * 0.3;
        });
      }

      controls.update();
      if (isRave) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      composer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
};
