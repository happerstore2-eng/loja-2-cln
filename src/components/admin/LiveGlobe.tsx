import { useEffect, useRef } from "react";
import createGlobe from "cobe";

export type GlobeMarker = { lat: number; lng: number; size: number };

export default function LiveGlobe({ markers }: { markers: GlobeMarker[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markersRef = useRef<GlobeMarker[]>(markers);
  markersRef.current = markers;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let phi = 0;
    let width = canvas.offsetWidth;

    const onResize = () => {
      width = canvas.offsetWidth;
    };
    window.addEventListener("resize", onResize);

    const globe = createGlobe(canvas, ({
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi: 0,
      theta: 0.25,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.25, 0.34, 0.55],
      markerColor: [0.4, 0.85, 0.6],
      glowColor: [0.15, 0.2, 0.35],
      markers: markersRef.current.map((m) => ({ location: [m.lat, m.lng], size: m.size })),
      onRender: (state: Record<string, unknown>) => {
        phi += 0.0035;
        state.phi = phi;
        state.width = width * 2;
        state.height = width * 2;
        state.markers = markersRef.current.map((m) => ({ location: [m.lat, m.lng], size: m.size }));
      },
    }) as unknown as Parameters<typeof createGlobe>[1]);

    return () => {
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full aspect-square max-w-[560px] mx-auto"
      style={{ contain: "layout paint size" }}
    />
  );
}
