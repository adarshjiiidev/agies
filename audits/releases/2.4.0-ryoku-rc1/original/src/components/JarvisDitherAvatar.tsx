import React, { useEffect, useRef } from 'react';
import type { JarvisLookId, JarvisSizeId } from '../core/aegisEngine';

declare global {
  interface Window {
    Jarvis?: {
      ditherKit?: (opts: Record<string, unknown>) => {
        create: (env: Record<string, unknown>) => {
          setLook: (look: string) => void;
          setForm: (form: string) => void;
          resize: (env: Record<string, unknown>) => void;
          appear: (mode?: string, x?: number, y?: number) => void;
          vanish: (mode?: string | null, immediate?: boolean) => void;
          update: (dt: number, env: Record<string, unknown>) => void;
          draw: (ctx: CanvasRenderingContext2D, env: Record<string, unknown>) => void;
          mover: { anchor: { x: number; y: number; r: number } };
        };
      };
    };
  }
}

const LED_PALETTE = [
  [4, 16, 18],
  [14, 92, 96],
  [40, 196, 184],
  [120, 255, 226],
  [230, 255, 250],
];

const POSES: Record<string, (t: number) => Record<string, unknown>> = {
  think: (t: number) => ({
    arms: 1,
    tl: [-0.08, 0.5 + Math.sin(t * 2) * 0.03],
    tr: [0.98, 0.34],
    mouth: Math.sin(t * 0.9) > 0.6 ? 'o' : 'flat',
    brow: 'raised',
  }),
  concerned: () => ({
    arms: 0.7,
    tl: [-0.45, 0.95],
    tr: [0.45, 0.95],
    mouth: 'frown',
    brow: 'raised',
  }),
};

interface JarvisDitherAvatarProps {
  look: JarvisLookId;
  size?: JarvisSizeId;
  width?: number;
  height?: number;
  busy?: boolean;
  pose?: 'think' | 'concerned' | null;
  actTrigger?: { name: 'wave' | 'hype' | 'upset' | 'remind' | 'motivate'; seq: number } | null;
  className?: string;
}

export const JarvisDitherAvatar: React.FC<JarvisDitherAvatarProps> = ({
  look,
  size = 'default',
  width = 88,
  height = 88,
  busy = false,
  pose = null,
  actTrigger = null,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<{
    kit: any;
    pluginKit: any;
    env: any;
    act: (name: string) => void;
    setLook: (l: string) => void;
    setForm: (f: string) => void;
    pose: string | null;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const zoom = 0.5;
    const unit = 340;
    const w = width / zoom;
    const h = height / zoom;
    const yRatio = 0.55;

    let pointer: [number, number] | null = null;
    const onPointerMove = (e: PointerEvent) => {
      pointer = [e.clientX, e.clientY];
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let clock = 0;
    let actUntil = 0;
    let pluginKitRef: any = null;

    if (window.Jarvis?.ditherKit) {
      const env = {
        w,
        h,
        dpr,
        t: 0,
        unit,
        transparent: true,
        spawn: { x: w / 2, y: h * yRatio },
        safe: { left: 0, right: 0, top: 0, bottom: 0 },
        mouse: { x: w / 2, y: h * yRatio, inside: false, active: false },
        sleepy: 0,
        reduced: false,
      };

      const kit = window.Jarvis.ditherKit({
        id: 'panel',
        label: 'Panel',
        matrix: true,
        pixel: 1.3,
        glow: 0.55,
        speed: 80,
        pal: LED_PALETTE,
        plugin: (pk: any) => {
          pluginKitRef = pk;
          return {
            busy: () => true,
            pose: () => {
              if (clock < actUntil) return null;
              const activePose = instanceRef.current?.pose;
              return activePose && POSES[activePose] ? POSES[activePose](clock) : null;
            },
          };
        },
      }).create(env);

      kit.setLook(look);
      kit.setForm(size);
      kit.resize(env);
      if (kit.mover) {
        kit.mover.anchor = { x: w / 2, y: h * yRatio, r: 1.5 };
      }
      kit.appear('crt', w / 2, h * yRatio);

      instanceRef.current = {
        kit,
        pluginKit: pluginKitRef,
        env,
        pose: busy ? 'think' : pose,
        act: (name: string) => {
          if (pluginKitRef?.startAct) {
            pluginKitRef.startAct(name);
            actUntil = clock + 3.0;
          }
        },
        setLook: (l: string) => kit.setLook(l),
        setForm: (f: string) => kit.setForm(f),
      };

      const step = (now: number) => {
        rafId = requestAnimationFrame(step);
        const dt = Math.min(1 / 30, (now - lastTime) / 1000);
        lastTime = now;
        clock += dt;
        env.t += dt;

        const rect = canvas.getBoundingClientRect();
        if (pointer) {
          env.mouse.x = (pointer[0] - rect.left) / zoom;
          env.mouse.y = (pointer[1] - rect.top) / zoom;
          env.mouse.inside = true;
          env.mouse.active = true;
        } else {
          env.mouse.x = w * 1.4;
          env.mouse.y = h * yRatio;
          env.mouse.inside = true;
          env.mouse.active = true;
        }

        kit.update(dt, env);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
        ctx.save();
        kit.draw(ctx, env);
        ctx.restore();
      };

      rafId = requestAnimationFrame(step);
    } else {
      // High-contrast Bayer dither fallback if scripts haven't hydrated
      const drawFallback = (now: number) => {
        rafId = requestAnimationFrame(drawFallback);
        const t = now / 1000;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const r = Math.min(cx, cy) * 0.65;
        ctx.fillStyle = '#0e5c60';
        for (let y = -r; y <= r; y += 4) {
          for (let x = -r; x <= r; x += 4) {
            if (x * x + y * y <= r * r) {
              const pulse = Math.sin(t * 3 + (x + y) * 0.05) > 0;
              ctx.fillStyle = pulse ? '#78ffe2' : '#28c4b8';
              ctx.fillRect(cx + x, cy + y, 2.5, 2.5);
            }
          }
        }
      };
      rafId = requestAnimationFrame(drawFallback);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [width, height]);

  useEffect(() => {
    if (instanceRef.current) {
      instanceRef.current.setLook(look);
    }
  }, [look]);

  useEffect(() => {
    if (instanceRef.current) {
      instanceRef.current.setForm(size);
    }
  }, [size]);

  useEffect(() => {
    if (instanceRef.current) {
      instanceRef.current.pose = busy ? 'think' : pose;
    }
  }, [busy, pose]);

  useEffect(() => {
    if (actTrigger && instanceRef.current) {
      instanceRef.current.act(actTrigger.name);
    }
  }, [actTrigger]);

  return (
    <canvas
      ref={canvasRef}
      className={`select-none ${className}`}
      aria-label={`Jarvis Character Companion (${look})`}
    />
  );
};
