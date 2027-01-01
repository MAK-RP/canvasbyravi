/** Renderer, lights and reflections, shared by every scene so the objects always look the same. */
import { ACESFilmicToneMapping, DirectionalLight, HemisphereLight, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const FOV = 30;
export const DISTANCE = 11;
/** How many units fit in the height of the picture, at the depth where the objects sit. */
export const UNITS_HIGH = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);

export function makeStudio(canvas: HTMLCanvasElement, options: { preserveDrawingBuffer?: boolean } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance", ...options });
  // Checking for shader errors makes the browser wait for the graphics chip.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();
  const key = new DirectionalLight("#fff1da", 2.1);
  key.position.set(-4, 6, 7);
  const rim = new DirectionalLight("#9fc4ff", 1.6);
  rim.position.set(6, 1, -4);
  scene.add(key, rim, new HemisphereLight("#ffffff", "#3a2a20", 0.5));
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DISTANCE;
  return {
    renderer,
    scene,
    camera,
    dispose() {
      scene.traverse((o) => {
        const mesh = o as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
        mesh.geometry?.dispose();
        [mesh.material].flat().forEach((m) => m?.dispose());
      });
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
