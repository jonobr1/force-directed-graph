import { OrthographicCamera, PerspectiveCamera, Scene } from 'three';
import { ForceDirectedGraph } from '../build/fdg.module.js';

// Generate a square with a transparent top, opaque middle and translucent
// bottom. Place it in a nonzero atlas row to catch flipped or incorrect UVs.
function sprite(color, bands = false) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.canvas.width = ctx.canvas.height = 96;
  ctx.fillStyle = color;
  if (bands) {
    ctx.fillRect(0, 32, 96, 32);
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, 64, 96, 32);
  } else {
    ctx.fillRect(0, 0, 96, 96);
  }
  return ctx.canvas.toDataURL();
}

export async function checkEndpoints(renderer, name) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-160.5, 160.5, 120.5, -120.5, 0.1, 500);
  camera.position.z = 100;
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  ctx.canvas.width = 321;
  ctx.canvas.height = 241;
  renderer.setSize(321, 241, false);
  renderer.setClearColor(0, 1);
  const graph = new ForceDirectedGraph(renderer);
  scene.add(graph);
  const nodes = [
    [-90, 80, 0, 2], [90, 80, 30, 0.6],
    [-90, 0, 30, 1, sprite('#ffffff')], [0, -100, 0, 1, sprite('#0000ff')],
    [90, 0, 0, 3.2, sprite('#ffffff', true)],
    [-90, -65, 1, 1], [90, -65, 1, 1], [0, -65, 0, 2],
  ].map(([x, y, z, size, image], id) => ({ id, x, y, z, size, image, color: '#ff0000', isStatic: true }));
  const links = [{ source: 0, target: 1 }, { source: 2, target: 4 }, { source: 5, target: 6 }];

  function draw() {
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0);
  }
  function check(x, y, expected, description) {
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    if (!expected(r, g, b)) throw Error(`${name} failed ${description} at (${x}, ${y}) with RGB ${r}, ${g}, ${b}`);
  }
  const red = (r, g) => r > 240 && g < 10;
  const green = (r, g) => r < 10 && g > 240;
  const blended = (r, g) => r > 45 && g > 45 && r < 240 && g < 240;
  try {
    await graph.set({ nodes, links });
    const atlas = graph.points.material.uniforms.textureAtlas.value;
    await Promise.all(atlas.map.map(image => image.decode()));
    graph.nodeScale = 20;
    graph.sizeAttenuation = false;
    graph.linewidth = 42;
    graph.linkColor.set(0x00ff00);
    graph.update(0);
    draw();
    check(87, 40, red, 'large far endpoint');
    check(93, 40, green, 'large endpoint edge');
    check(246, 40, red, 'small near endpoint');
    check(241, 40, green, 'small endpoint edge');
    check(160, 185, green, 'unrelated foreground link');
    check(230, 103, green, 'transparent image');
    check(230, 120, red, 'opaque image');
    check(222, 137, blended, 'translucent square corner outside circle');

    graph.opacity = 0.5;
    draw();
    check(70, 40, blended, 'translucent circle');
    check(230, 120, blended, 'translucent image');
    graph.opacity = 1;
    graph.points.visible = false;
    draw();
    check(70, 40, green, 'hidden points');
    check(230, 120, green, 'hidden image');
    graph.points.visible = true;
    graph.nodeScale = 10;
    draw();
    check(87, 40, green, 'live node scale');
    graph.nodeRadius = 2;
    graph.sizeAttenuation = true;
    graph.frustumSize = 150;
    draw();
    check(95, 40, red, 'attenuated source radius');
    check(240, 40, red, 'attenuated target radius');
    graph.opacity = 0;
    draw();
    check(70, 40, (r, g) => !r && !g, 'zero opacity');

    // A distant tilted link can round to a closer depth than its endpoint.
    // Compare the blended result with a link receding from the same point.
    const perspective = new PerspectiveCamera(50, 321 / 241, 0.1, 2000);
    await graph.set({
      nodes: [0, 60].map((x, id) => ({ id, x, y: 0, z: 0, color: '#ff0000', isStatic: true })),
      links: [{ source: 0, target: 1 }],
    });
    graph.sizeAttenuation = false;
    graph.opacity = 0.5;
    graph.linewidth = 6;
    function sample(angle) {
      perspective.position.set(250 * Math.sin(angle), 0, 250 * Math.cos(angle));
      perspective.lookAt(0, 0, 0);
      renderer.render(scene, perspective);
      ctx.drawImage(renderer.domElement, 0, 0);
      return ctx.getImageData(160, 120, 1, 1).data;
    }
    const reference = sample(-0.5);
    const tilted = sample(0.5);
    if (!blended(...reference) || tilted.some((v, i) => Math.abs(v - reference[i]) > 2)) {
      throw Error(`${name} changed translucent endpoint blending with camera angle`);
    }
  } finally {
    graph.dispose();
  }
}
