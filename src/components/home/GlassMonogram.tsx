import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface GlassMonogramProps {
  /** Progression de défilement de la section (0 → 1), lue dans la boucle d'animation. */
  progressRef: React.MutableRefObject<number>;
  className?: string;
}

/**
 * Emblème T en verre fumé, arêtes laiton, rendu localement avec Three.js.
 * Le rendu est décoratif : un fallback CSS reste affiché si WebGL échoue,
 * si l'utilisateur préfère réduire les mouvements ou pendant le chargement.
 */
export function GlassMonogram({ progressRef, className }: GlassMonogramProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let disposed = false;
    let raf = 0;
    let renderer: any = null;
    let scene: any = null;
    let camera: any = null;
    let logo: any = null;
    let tilt: any = null;
    let ring: any = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let trigger: IntersectionObserver | null = null;
    let visible = true;
    let openedAt = 0;
    let yaw = -0.92;

    const start = async () => {
      try {
        const THREE = await import('three');
        if (disposed) return;

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
        });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.style.cssText =
          'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
        renderer.domElement.setAttribute('aria-hidden', 'true');
        host.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(27, 1, 10, 20000);
        camera.position.set(0, 60, 2400);
        camera.lookAt(0, 0, 0);

        // Studio local : ciel ivoire très clair en haut, reflet laiton, profondeur encre en bas.
        const cv = document.createElement('canvas');
        cv.width = 1024;
        cv.height = 512;
        const ctx = cv.getContext('2d');
        if (ctx) {
          const grd = ctx.createLinearGradient(0, 0, 0, 512);
          grd.addColorStop(0, '#eef3f6');
          grd.addColorStop(0.26, '#b8c4ce');
          grd.addColorStop(0.44, '#63727f');
          grd.addColorStop(0.5, '#153043');
          grd.addColorStop(0.68, '#071e2d');
          grd.addColorStop(1, '#020810');
          ctx.fillStyle = grd;
          ctx.fillRect(0, 0, 1024, 512);

          const softbox = ctx.createRadialGradient(310, 90, 4, 310, 90, 260);
          softbox.addColorStop(0, 'rgba(255,252,240,1)');
          softbox.addColorStop(0.4, 'rgba(255,244,218,0.45)');
          softbox.addColorStop(1, 'rgba(255,244,218,0)');
          ctx.fillStyle = softbox;
          ctx.fillRect(0, 0, 1024, 512);

          const brass = ctx.createRadialGradient(790, 310, 5, 790, 310, 240);
          brass.addColorStop(0, 'rgba(232,185,103,0.42)');
          brass.addColorStop(1, 'rgba(232,185,103,0)');
          ctx.fillStyle = brass;
          ctx.fillRect(0, 0, 1024, 512);
        }
        const env = new THREE.CanvasTexture(cv);
        env.mapping = THREE.EquirectangularReflectionMapping;
        env.colorSpace = THREE.SRGBColorSpace;
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromEquirectangular(env).texture;
        pmrem.dispose();
        env.dispose();

        const key = new THREE.DirectionalLight(0xfff4df, 1.5);
        key.position.set(-620, 1500, 1000);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xffd18a, 0.8);
        rim.position.set(900, 260, -500);
        scene.add(rim);

        const D = 168;
        const points: [number, number][] = [
          [-465, 395],
          [465, 395],
          [465, 175],
          [140, 175],
          [140, -395],
          [-140, -395],
          [-140, 175],
          [-465, 175],
        ];

        const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: D,
          bevelEnabled: true,
          bevelThickness: 13,
          bevelSize: 11,
          bevelSegments: 3,
          curveSegments: 4,
        });
        geo.translate(0, 0, -D / 2);
        geo.computeVertexNormals();

        const back = new THREE.MeshPhysicalMaterial({
          color: 0x102a3d,
          roughness: 0.06,
          transparent: true,
          opacity: 0.84,
          side: THREE.BackSide,
          depthWrite: false,
          clearcoat: 1,
          clearcoatRoughness: 0.025,
          envMapIntensity: 1.8,
        });
        const front = back.clone();
        front.side = THREE.FrontSide;
        front.opacity = 0.54;
        front.envMapIntensity = 2.3;

        const trim = new THREE.MeshPhysicalMaterial({
          color: 0xd8b36c,
          metalness: 1,
          roughness: 0.16,
          envMapIntensity: 2.2,
        });
        const ringMaterial = trim.clone();
        ringMaterial.transparent = true;
        ringMaterial.opacity = 0.48;

        logo = new THREE.Group();

        const meshBack = new THREE.Mesh(geo, back);
        meshBack.renderOrder = 1;
        logo.add(meshBack);

        const meshFront = new THREE.Mesh(geo, front);
        meshFront.renderOrder = 2;
        logo.add(meshFront);

        // Arêtes laiton aux deux faces + petits cylindres sur les angles.
        for (const z of [D / 2, -D / 2]) {
          const path = new THREE.CurvePath();
          for (let i = 0; i < points.length; i++) {
            const a = points[i];
            const b = points[(i + 1) % points.length];
            path.add(
              new THREE.LineCurve3(
                new THREE.Vector3(a[0], a[1], z),
                new THREE.Vector3(b[0], b[1], z),
              ),
            );
          }
          const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 48, 4.4, 8, true), trim);
          tube.renderOrder = 3;
          logo.add(tube);

          for (const [px, py] of points) {
            const corner = new THREE.CylinderGeometry(4.4, 4.4, 8, 8);
            corner.rotateX(Math.PI / 2);
            const cap = new THREE.Mesh(corner, trim);
            cap.position.set(px, py, z);
            cap.renderOrder = 4;
            logo.add(cap);
          }
        }

        tilt = new THREE.Group();
        tilt.rotation.x = -0.16;
        tilt.add(logo);
        scene.add(tilt);

        // Fin anneau de laiton : léger halo orbital autour de l'emblème.
        ring = new THREE.Mesh(new THREE.TorusGeometry(530, 1.7, 12, 192), ringMaterial);
        ring.rotation.x = 1.18;
        ring.rotation.y = 0.22;
        ring.position.set(0, -10, -50);
        ring.renderOrder = 0;
        scene.add(ring);

        const size = () => {
          const rect = host.getBoundingClientRect();
          const w = Math.max(1, Math.round(rect.width));
          const h = Math.max(1, Math.round(rect.height));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };

        ro = new ResizeObserver(size);
        ro.observe(host);
        size();

        io = new IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
          },
          { rootMargin: '120px' },
        );
        io.observe(host);

        let firstFrame = true;
        const frame = (now: number) => {
          raf = requestAnimationFrame(frame);
          if (disposed) return;
          if (visible && !openedAt) openedAt = now;

          if (!visible) return;

          if (firstFrame) {
            firstFrame = false;
            renderer.render(scene, camera);
            setReady(true);
          }

          const open = openedAt ? Math.min(1, (now - openedAt) / 2200) : 0;
          const opened = 1 - Math.pow(1 - open, 4);
          const p = Math.min(1, Math.max(0, progressRef.current || 0));

          const targetYaw = -0.92 + 0.56 * opened + p * 1.8;
          yaw += (targetYaw - yaw) * 0.075;
          logo.rotation.y = yaw;
          logo.position.y = Math.sin(now * 0.00055) * 10;

          tilt.rotation.x = -0.16 + Math.sin(p * Math.PI) * 0.18 - 0.05 * opened;
          tilt.rotation.z = Math.sin(p * Math.PI) * 0.035;

          ring.rotation.z = 0.25 + p * 0.55;
          ring.position.y = -10 + Math.sin(now * 0.0004) * 14;

          camera.position.z = 2400 - Math.sin(p * Math.PI) * 180;
          camera.position.y = 60 + Math.sin(p * Math.PI) * 35;
          camera.lookAt(0, 0, 0);

          renderer.render(scene, camera);
        };

        raf = requestAnimationFrame(frame);
      } catch {
        setReady(false);
      }
    };

    // Three.js (≈ 690 Ko) n'est chargé qu'à l'approche de la section.
    trigger = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          trigger?.disconnect();
          trigger = null;
          void start();
        }
      },
      { rootMargin: '320px' },
    );
    trigger.observe(host);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      trigger?.disconnect();
      ro?.disconnect();
      io?.disconnect();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
      if (scene) {
        scene.traverse((obj: any) => {
          obj.geometry?.dispose?.();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose?.());
          else mat?.dispose?.();
        });
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={hostRef}
      className={cn('relative h-full w-full', className)}
      aria-hidden="true"
    >
      {/* Fallback statique (WebGL indisponible, mouvement réduit ou chargement). */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-700',
          ready ? 'opacity-0' : 'opacity-100',
        )}
      >
        <div className="relative flex aspect-square w-[70%] items-center justify-center">
          <div className="absolute inset-[3%] rounded-full border border-[#d8b36c]/25" />
          <div className="absolute inset-[15%] rounded-full border border-white/10" />
          <div className="flex h-[52%] w-[52%] items-center justify-center rounded-[28%] border border-[#d8b36c]/40 bg-[linear-gradient(145deg,rgba(255,255,255,0.15),rgba(255,255,255,0.015)_45%,rgba(216,179,108,0.12))] shadow-[0_50px_90px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm">
            <span className="font-heading text-[clamp(4rem,10vw,10rem)] leading-none text-[#e0bf7f]">
              T
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
