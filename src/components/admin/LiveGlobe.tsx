import { useEffect, useRef } from "react";
import { geoOrthographic, geoPath, geoGraticule10, geoDistance } from "d3-geo";
import { feature } from "topojson-client";
import land110m from "world-atlas/land-110m.json";
import type { FeatureCollection, Geometry } from "geojson";

export type GlobeMarker = { lat: number; lng: number; size: number };

const LAND = feature(
  land110m as never,
  (land110m as never as { objects: { land: unknown } }).objects.land as never,
) as unknown as FeatureCollection<Geometry>;

const GRATICULE = geoGraticule10();

export default function LiveGlobe({ markers }: { markers: GlobeMarker[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markersRef = useRef<GlobeMarker[]>(markers);
  markersRef.current = markers;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let size = 0;
    let raf = 0;
    let lambda = 0; // rotação horizontal controlada pelo mouse
    let phi = -12; // inclinação controlada pelo mouse
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const k = 0.35;
      lambda = (lambda + (e.clientX - lastX) * k) % 360;
      phi = Math.max(-80, Math.min(80, phi - (e.clientY - lastY) * k));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const projection = geoOrthographic().clipAngle(90);
    const path = geoPath(projection, ctx);

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const css = canvas.clientWidth || 480;
      size = css;
      canvas.width = Math.round(css * dpr);
      canvas.height = Math.round(css * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!size) return;

      const r = size / 2 - 6;
      projection.scale(r).translate([size / 2, size / 2]).rotate([lambda, phi, 0]);

      ctx.clearRect(0, 0, size, size);

      // Ocean sphere
      ctx.beginPath();
      path({ type: "Sphere" });
      const ocean = ctx.createRadialGradient(
        size * 0.38, size * 0.32, r * 0.1,
        size / 2, size / 2, r,
      );
      ocean.addColorStop(0, "#1b2b52");
      ocean.addColorStop(1, "#0a1226");
      ctx.fillStyle = ocean;
      ctx.fill();

      // Graticule
      ctx.beginPath();
      path(GRATICULE);
      ctx.strokeStyle = "rgba(120,160,220,0.13)";
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Continents
      ctx.beginPath();
      path(LAND);
      ctx.fillStyle = "#2f7d63";
      ctx.fill();
      ctx.strokeStyle = "rgba(150,255,210,0.35)";
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Sphere outline + glow
      ctx.beginPath();
      path({ type: "Sphere" });
      ctx.strokeStyle = "rgba(120,180,255,0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Markers (visitors)
      const center = projection.rotate();
      const centerCoords: [number, number] = [-center[0], -center[1]];
      const pulse = (Math.sin(t / 420) + 1) / 2;

      for (const m of markersRef.current) {
        const coords: [number, number] = [m.lng, m.lat];
        if (geoDistance(coords, centerCoords) > Math.PI / 2) continue;
        const pt = projection(coords);
        if (!pt) continue;
        const [x, y] = pt;
        const base = 2.5 + m.size * 40;

        ctx.beginPath();
        ctx.arc(x, y, base + pulse * base * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(52,211,153,${0.28 * (1 - pulse)})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, base, 0, Math.PI * 2);
        ctx.fillStyle = "#34d399";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full aspect-square max-w-[460px] mx-auto cursor-grab active:cursor-grabbing touch-none select-none"
    />
  );
}
