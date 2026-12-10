import * as THREE from 'three';

// Topology is computed in model space so a box has twelve edges, irrespective
// of the number of triangles used to draw its planar faces.
const creaseCosine = Math.cos(22 * Math.PI / 180);
const vertexScale = 1e6; // glTF coordinates are metres
const outlines = new WeakMap();
const styled = new WeakSet();
const graphicMaterials = new Set(['Core stipple', 'Study highlight', 'Datum']);
const surfaceColors = new Map();
const softwareTargets = new WeakMap();
const alpha = 0.82;

function edgeMasks(geometry) {
  const positions = geometry.getAttribute('position');
  const indices = geometry.index?.array;
  const count = indices?.length ?? positions.count;
  const ids = new Uint32Array(positions.count);
  const vertices = new Map(), edges = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < positions.count; i++) {
    a.fromBufferAttribute(positions, i);
    const key = [a.x, a.y, a.z].map(n => Math.round(n * vertexScale)).join(',');
    let id = vertices.get(key);
    if (id === undefined) { id = vertices.size; vertices.set(key, id); }
    ids[i] = id;
  }
  const masks = new Uint8Array(count / 3);
  for (let offset = 0; offset < count; offset += 3) {
    const face = offset / 3;
    const x = indices?.[offset] ?? offset;
    const y = indices?.[offset + 1] ?? offset + 1;
    const z = indices?.[offset + 2] ?? offset + 2;
    a.fromBufferAttribute(positions, x);
    b.fromBufferAttribute(positions, y).sub(a);
    c.fromBufferAttribute(positions, z).sub(a);
    const normal = b.cross(c);
    if (normal.lengthSq() < 1e-22) continue;
    normal.normalize();
    const corners = [ids[x], ids[y], ids[z]];
    for (let opposite = 0; opposite < 3; opposite++) {
      const first = corners[(opposite + 1) % 3], last = corners[(opposite + 2) % 3];
      const key = first < last ? first * vertices.size + last : last * vertices.size + first;
      const entry = edges.get(key);
      if (entry) {
        if (entry.normal.dot(normal) < creaseCosine) entry.fold = true;
        entry.faces.push([face, opposite]);
      } else {
        edges.set(key, {normal: normal.clone(), fold: false, faces: [[face, opposite]]});
      }
    }
  }
  for (const edge of edges.values()) {
    if (edge.faces.length === 1 || edge.fold) {
      for (const [face, opposite] of edge.faces) masks[face] |= 1 << opposite;
    }
  }
  return masks;
}

function outlinedGeometry(source) {
  if (outlines.has(source)) return outlines.get(source);
  const masks = edgeMasks(source);
  const geometry = source.index ? source.toNonIndexed() : source.clone();
  const bary = new Uint8Array(masks.length * 9);
  for (let face = 0; face < masks.length; face++) {
    for (let corner = 0; corner < 3; corner++) {
      for (let axis = 0; axis < 3; axis++) {
        bary[face * 9 + corner * 3 + axis] = (masks[face] & 1 << axis) ? Number(corner === axis) : 1;
      }
    }
  }
  geometry.setAttribute('featureEdge', new THREE.BufferAttribute(bary, 3));
  geometry.userData.faceEdgeMasks = masks;
  outlines.set(source, geometry);
  return geometry;
}

export function shadeFeatureEdges(material, pixelRatio = 1) {
  if (!material || styled.has(material) || graphicMaterials.has(material.name)) return material;
  styled.add(material);
  const prior = material.onBeforeCompile;
  material.onBeforeCompile = function(shader, renderer) {
    prior.call(this, shader, renderer);
    shader.uniforms.edgePixelRatio = { value: pixelRatio * (material.userData.fineJoint ? .56 : 1) };
    shader.vertexShader = 'attribute vec3 featureEdge; varying vec3 vFeatureEdge;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFeatureEdge = featureEdge;');
    shader.fragmentShader = 'varying vec3 vFeatureEdge; uniform float edgePixelRatio;\n' +
      shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
        vec3 dxEdge = dFdx(vFeatureEdge), dyEdge = dFdy(vFeatureEdge);
        vec3 distanceToEdge = vFeatureEdge / max(sqrt(dxEdge*dxEdge + dyEdge*dyEdge), vec3(0.000001));
        float nearestEdge = min(distanceToEdge.x, min(distanceToEdge.y, distanceToEdge.z));
        float ink = 1.0 - smoothstep(0.04, 1.02, nearestEdge / edgePixelRatio);
        float surfaceLight = dot(gl_FragColor.rgb, vec3(0.213, 0.715, 0.072));
        vec3 edgeInk = surfaceLight < 0.335 ? vec3(0.659, 0.722, 0.725) : vec3(0.145, 0.208, 0.220);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, edgeInk, ink * ${material.userData.fineJoint ? '0.48' : '0.82'});
      `);
  };
  material.customProgramCacheKey = () => material.userData.fineJoint ? 'enclosure-fine-joints-v1' : 'taubman-feature-edges-v1';
  material.needsUpdate = true;
  return material;
}

export function prepareFeatureEdges(model, pixelRatio) {
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (materials.every(mat => graphicMaterials.has(mat.name))) return;
    mesh.geometry = outlinedGeometry(mesh.geometry);
    for (const mat of materials) shadeFeatureEdges(mat, pixelRatio);
  });
}

// The fallback rasterizes the same masked edges while shading each triangle.
// A depth buffer covers rear surfaces and their strokes, including where long
// panels and steel members overlap and painter sorting alone cannot decide.
function surfaceColor(style) {
  if (surfaceColors.has(style)) return surfaceColors.get(style);
  const rgb = new THREE.Color(style).convertLinearToSRGB();
  const r = Math.round(255 * rgb.r), g = Math.round(255 * rgb.g), b = Math.round(255 * rgb.b);
  const dark = .213 * r + .715 * g + .072 * b < 85.4;
  const color = {r, g, b, dr: (dark ? 168 : 37) - r, dg: (dark ? 184 : 53) - g, db: (dark ? 185 : 56) - b};
  surfaceColors.set(style, color);
  return color;
}

function trianglePixels(target, face, width, height, pixelRatio) {
  const {q, a, b, c, edgeMask} = face;
  const ax = (q[a] + 1) * width / 2, ay = (1 - q[a + 1]) * height / 2;
  const bx = (q[b] + 1) * width / 2, by = (1 - q[b + 1]) * height / 2;
  const cx = (q[c] + 1) * width / 2, cy = (1 - q[c + 1]) * height / 2;
  const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5));
  const right = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx) - .5));
  const top = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5));
  const bottom = Math.min(height - 1, Math.floor(Math.max(ay, by, cy) - .5));
  if (left > right || top > bottom) return;

  // Front-facing triangles are clockwise after viewport Y inversion.
  const x0 = cy - by, x1 = ay - cy, x2 = by - ay;
  const y0 = bx - cx, y1 = cx - ax, y2 = ax - bx;
  const area = x0 * (ax - bx) + y0 * (ay - by);
  if (area < 1e-7) return;
  const az = q[a + 2], bz = q[b + 2], cz = q[c + 2];
  const dzx = ((az - cz) * x0 + (bz - cz) * x1) / area;
  const dzy = ((az - cz) * y0 + (bz - cz) * y1) / area;
  // Adjacent opaque surfaces cover a crease from both sides. Each interior
  // half stroke is one CSS pixel including its antialiasing shoulder.
  const scale0 = 1 / (Math.hypot(x0, y0) * pixelRatio);
  const scale1 = 1 / (Math.hypot(x1, y1) * pixelRatio);
  const scale2 = 1 / (Math.hypot(x2, y2) * pixelRatio);
  let start0 = x0 * (left + .5 - bx) + y0 * (top + .5 - by);
  let start1 = x1 * (left + .5 - cx) + y1 * (top + .5 - cy);
  let start2 = area - start0 - start1;
  let startZ = cz + ((az - cz) * start0 + (bz - cz) * start1) / area;
  const {depth, image} = target, pixels = image.data;
  const {r, g, b: blue, dr, dg, db} = surfaceColor(face.color);
  const opaque = face.alpha >= .999;
  const opacity = Math.min(1, Math.max(0, face.alpha));
  for (let y = top; y <= bottom; y++, start0 += y0, start1 += y1, start2 += y2, startZ += dzy) {
    let e0 = start0, e1 = start1, e2 = start2, z = startZ, idx = y * width + left;
    for (let x = left; x <= right; x++, e0 += x0, e1 += x1, e2 += x2, z += dzx, idx++) {
      if (e0 < 0 || e1 < 0 || e2 < 0 || z > depth[idx] + 1e-9) continue;
      let ink = 0;
      if (edgeMask) {
        const d0 = edgeMask & 1 ? e0 * scale0 : 2;
        const d1 = edgeMask & 2 ? e1 * scale1 : 2;
        const d2 = edgeMask & 4 ? e2 * scale2 : 2;
        const d = Math.min(d0, d1, d2) / (face.fineJoint ? .56 : 1);
        if (d < 1.02) {
          const t = Math.max(0, (d - .04) / .98);
          ink = (face.fineJoint ? .48 : alpha) * (1 - t*t*(3 - 2*t));
        }
      }
      const i = idx * 4;
      const red = r + ink * dr, green = g + ink * dg, blueOut = blue + ink * db;
      if (opaque) {
        depth[idx] = z;
        pixels[i] = red; pixels[i + 1] = green; pixels[i + 2] = blueOut; pixels[i + 3] = 255;
      } else {
        const previous = pixels[i + 3] / 255 * (1 - opacity);
        const outAlpha = previous + opacity;
        if (!outAlpha) continue;
        const mix = opacity / outAlpha;
        pixels[i] += (red - pixels[i]) * mix;
        pixels[i + 1] += (green - pixels[i + 1]) * mix;
        pixels[i + 2] += (blueOut - pixels[i + 2]) * mix;
        pixels[i + 3] = 255 * outAlpha;
      }
    }
  }
}

export function drawFeatureFaces(ctx, faces, width, height, pixelRatio) {
  let target = softwareTargets.get(ctx);
  if (!target || target.image.width !== width || target.image.height !== height) {
    target = {image: ctx.createImageData(width, height), depth: new Float64Array(width * height)};
    softwareTargets.set(ctx, target);
  }
  target.image.data.fill(0);
  target.depth.fill(Infinity);
  const translucent = [];
  for (const face of faces) {
    if (face.alpha >= .999) trianglePixels(target, face, width, height, pixelRatio);
    else if (face.alpha > .001) translucent.push(face);
  }
  translucent.sort((a, b) => b.z - a.z);
  for (const face of translucent) trianglePixels(target, face, width, height, pixelRatio);
  ctx.putImageData(target.image, 0, 0);
}

export function sizeSoftwareCanvas(canvas, cssWidth, cssHeight, moving) {
  if (!cssWidth || !cssHeight) return;
  // Preserve a crisp still view while budgeting CPU fill rate during movement,
  // including fullscreen markups and high-DPI devices without graphics support.
  const pixelBudget = moving ? 280000 : 600000;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(pixelBudget / (cssWidth * cssHeight)));
  const width = Math.max(1, Math.round(cssWidth * ratio));
  const height = Math.max(1, Math.round(cssHeight * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
}
