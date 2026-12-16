import {
  Color,
  ShaderMaterial,
  WebGLRenderTarget,
  Sprite,
  SpriteMaterial
} from "three";
import shader from "./shaders/hit.js";

const color = new Color();

export class Hit {

  parent = null;

  renderTarget = new WebGLRenderTarget(1, 1);
  width = 1;
  height = 1;
  ratio = 1;

  material = null;
  helper = null;

  constructor(fdg) {

    this.parent = fdg;
    this.helper = new Sprite(new SpriteMaterial({
      map: this.renderTarget.texture
    }));

    this.material = new ShaderMaterial({
      uniforms: {
        hitScale: { value: 2 }
      },
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader,
      transparent: true
    });

  }

  inherit(mesh) {
    this.material.uniforms = {
      ...this.material.uniforms,
      ...mesh.material.uniforms
    };
  }

  setSize(width, height) {

    const { helper, ratio, renderTarget } = this;

    const w = width * ratio;
    const h = height * ratio;

    if (this.width !== width || this.height !== height) {
      this.width = width;
      this.height = height;
      renderTarget.setSize(w, h);
      helper.scale.set(w, h, 1);
    }

  }

  compute(renderer, camera) {

    const { points } = this.parent;
    const renderTarget = renderer.getRenderTarget();
    const material = points.material;
    const alpha = renderer.getClearAlpha();
    const autoClear = renderer.autoClear;
    renderer.getClearColor(color);

    // Only the points encode node IDs. In particular, labels draw over the
    // nodes with depth testing disabled and must stay out of this pass.
    points.updateWorldMatrix(true, false);
    try {
      points.material = this.material;
      renderer.setRenderTarget(this.renderTarget);
      renderer.setClearColor(0x000000, 0);
      renderer.autoClear = false;
      renderer.clear(true, true, false);
      renderer.render(points, camera);
    } finally {
      points.material = material;
      renderer.autoClear = autoClear;
      renderer.setRenderTarget(renderTarget);
      renderer.setClearColor(color, alpha);
    }

  }

  dispose() {
    if (!this.material) return;
    this.parent = null;
    this.renderTarget.dispose();
    this.width = 1;
    this.height = 1;
    this.ratio = 1;
  
    this.material.dispose();
    // Sprite geometry is shared by Three.js; only the material belongs to us.
    this.helper.material.dispose();

    this.material = null;
    this.helper = null;

  }

}
