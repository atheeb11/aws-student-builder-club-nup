import * as THREE from "three";

export function mountScene(container: HTMLDivElement, canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const width = container.clientWidth || 560;
  const height = container.clientHeight || 520;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 8.2);

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.appendChild(renderer.domElement);

  // Dynamic Lighting
  const ambientLight = new THREE.AmbientLight(0x88bbee, 0.85);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x00cfff, 24, 18);
  cyanLight.position.set(3.5, 3.2, 4.5);
  scene.add(cyanLight);

  const orangeLight = new THREE.PointLight(0xff9900, 22, 16);
  orangeLight.position.set(-3.2, -1.8, 4.2);
  scene.add(orangeLight);

  const blueRimLight = new THREE.DirectionalLight(0x0972d3, 2.2);
  blueRimLight.position.set(-2, 4, -3);
  scene.add(blueRimLight);

  // Root group for mouse parallax & floating
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // 1. Transparent Blue Glass Cloud (multi-lobe sculptural form)
  const cloudGroup = new THREE.Group();
  rootGroup.add(cloudGroup);

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x0c5fb8),
    emissive: new THREE.Color(0x041d3c),
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.08,
    transmission: 0.72,
    transparent: true,
    opacity: 0.68,
    ior: 1.45,
    thickness: 1.4,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const wireMaterial = new THREE.MeshBasicMaterial({
    color: 0x00cfff,
    wireframe: true,
    transparent: true,
    opacity: 0.11,
  });

  const cloudLobes: Array<[number, number, number, number]> = [
    [0, 0.25, 0, 1.38],
    [-1.18, -0.1, 0.12, 1.02],
    [1.22, -0.05, 0.08, 1.08],
    [-0.58, 0.85, -0.18, 0.94],
    [0.68, 0.78, -0.12, 0.9],
    [-1.85, -0.35, -0.15, 0.72],
    [1.88, -0.3, -0.15, 0.76],
    [0, -0.32, 0.25, 1.15],
  ];

  cloudLobes.forEach(([x, y, z, r]) => {
    const geo = new THREE.SphereGeometry(r, 32, 32);
    const mesh = new THREE.Mesh(geo, glassMaterial);
    mesh.position.set(x, y, z);
    cloudGroup.add(mesh);

    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.015, 14, 14),
      wireMaterial
    );
    wire.position.set(x, y, z);
    cloudGroup.add(wire);
  });

  // 2. Signature AWS Orange Smile Arc in front of the cloud
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.15, -0.25, 1.38),
    new THREE.Vector3(-0.35, -0.62, 1.56),
    new THREE.Vector3(0.45, -0.58, 1.54),
    new THREE.Vector3(1.18, -0.18, 1.35),
  ]);
  const smileGeo = new THREE.TubeGeometry(smileCurve, 48, 0.068, 16, false);
  const smileMat = new THREE.MeshStandardMaterial({
    color: 0xff9900,
    emissive: 0xff9900,
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.3,
  });
  const smileMesh = new THREE.Mesh(smileGeo, smileMat);
  cloudGroup.add(smileMesh);

  // Arrowhead at the end of the AWS smile
  const arrowGeo = new THREE.ConeGeometry(0.14, 0.32, 12);
  const arrowMesh = new THREE.Mesh(arrowGeo, smileMat);
  arrowMesh.position.set(1.24, -0.14, 1.33);
  arrowMesh.rotation.z = -0.78;
  arrowMesh.rotation.x = 0.2;
  cloudGroup.add(arrowMesh);

  // 3. Flowing Orange & Electric-Blue Fiber-Optic Light Trails
  const trailSpecs = [
    {
      color: 0xff9900,
      points: [
        new THREE.Vector3(-3.6, -1.6, -1.2),
        new THREE.Vector3(-1.8, -0.6, 0.6),
        new THREE.Vector3(0.2, 0.6, 1.4),
        new THREE.Vector3(2.2, 1.1, 0.2),
        new THREE.Vector3(3.8, 1.7, -1.0),
      ],
    },
    {
      color: 0x00cfff,
      points: [
        new THREE.Vector3(-3.4, 1.6, -0.8),
        new THREE.Vector3(-1.4, 0.8, 0.9),
        new THREE.Vector3(0.6, -0.3, 1.3),
        new THREE.Vector3(2.4, -1.0, 0.4),
        new THREE.Vector3(3.8, -1.5, -0.9),
      ],
    },
    {
      color: 0x0972d3,
      points: [
        new THREE.Vector3(-2.6, -2.2, 0.3),
        new THREE.Vector3(-0.9, -1.1, 1.1),
        new THREE.Vector3(1.1, 0.4, 1.2),
        new THREE.Vector3(2.8, 1.8, -0.4),
      ],
    },
  ];

  const pulseNodes: Array<{
    curve: THREE.CatmullRomCurve3;
    mesh: THREE.Mesh;
    speed: number;
    offset: number;
  }> = [];

  trailSpecs.forEach((spec, idx) => {
    const curve = new THREE.CatmullRomCurve3(spec.points);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.022, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: 0.48,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    rootGroup.add(tube);

    const pulseGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: spec.color });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    rootGroup.add(pulse);

    pulseNodes.push({
      curve,
      mesh: pulse,
      speed: 0.22 + idx * 0.06,
      offset: idx * 0.33,
    });
  });

  // 4. Glowing Network Nodes & Connections
  const nodePositions: THREE.Vector3[] = [];
  const nodeGroup = new THREE.Group();
  rootGroup.add(nodeGroup);

  const nodeGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const nodeCyanMat = new THREE.MeshBasicMaterial({ color: 0x00cfff });
  const nodeOrangeMat = new THREE.MeshBasicMaterial({ color: 0xff9900 });

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const radius = 2.4 + (i % 3) * 0.45;
    const pos = new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle * 1.5) * 1.35,
      Math.sin(angle) * 1.2 - 0.3
    );
    nodePositions.push(pos);
    const nMesh = new THREE.Mesh(
      nodeGeo,
      i % 3 === 0 ? nodeOrangeMat : nodeCyanMat
    );
    nMesh.position.copy(pos);
    nodeGroup.add(nMesh);
  }

  const lineVertices: number[] = [];
  for (let i = 0; i < nodePositions.length; i++) {
    const a = nodePositions[i];
    const b = nodePositions[(i + 1) % nodePositions.length];
    const c = nodePositions[(i + 4) % nodePositions.length];
    lineVertices.push(a.x, a.y, a.z, b.x, b.y, b.z);
    lineVertices.push(a.x, a.y, a.z, c.x, c.y, c.z);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(lineVertices, 3)
  );
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x0972d3,
    transparent: true,
    opacity: 0.32,
  });
  const networkLines = new THREE.LineSegments(lineGeo, lineMat);
  nodeGroup.add(networkLines);

  // 5. Floating Particles
  const particleCount = 120;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 9.5;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5.0;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(particlePositions, 3)
  );
  const particleMat = new THREE.PointsMaterial({
    color: 0x00cfff,
    size: 0.045,
    transparent: true,
    opacity: 0.65,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  rootGroup.add(particles);

  let inView = false;
  // Mouse-responsive parallax
  let targetMouseX = 0;
  let targetMouseY = 0;
  const handlePointerMove = (e: PointerEvent) => {
    if (!inView) return;
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    targetMouseX = Math.max(-1, Math.min(1, nx));
    targetMouseY = Math.max(-1, Math.min(1, ny));
  };
  window.addEventListener("pointermove", handlePointerMove, { passive: true });

  // Resize observer
  const handleResize = () => {
    if (!inView) return;
    const w = container.clientWidth || 560;
    const h = container.clientHeight || 520;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", handleResize);

  let frameId = 0;
  let start: number | undefined;
  let disposed = false;
  const animate = (now: number) => {
    if (disposed || !inView || document.hidden) return;
    // Use the animation timestamp for both values, including the first frame.
    start ??= now;
    const elapsed = Math.max(0, now - start) / 1000;
    cloudGroup.position.y = Math.sin(elapsed * 1.15) * 0.16;
    cloudGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.12 + targetMouseX * 0.22;
    cloudGroup.rotation.x = Math.cos(elapsed * 0.35) * 0.06 - targetMouseY * 0.14;

    nodeGroup.rotation.y = elapsed * 0.08 + targetMouseX * 0.12;
    nodeGroup.rotation.x = -targetMouseY * 0.08;

    particles.rotation.y = -elapsed * 0.03;

    pulseNodes.forEach((p) => {
      const t = (elapsed * p.speed + p.offset) % 1;
      p.curve.getPointAt(t, p.mesh.position);
    });

    renderer.render(scene, camera);
    if (!context.isContextLost() && container.style.backgroundImage !== "none") {
      container.style.backgroundImage = "none";
    }
    frameId = requestAnimationFrame(animate);
  };

  const update = () => {
    cancelAnimationFrame(frameId);
    if (!disposed && inView && !document.hidden && !context.isContextLost()) {
      handleResize();
      frameId = requestAnimationFrame(animate);
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  });
  observer.observe(container);
  document.addEventListener("visibilitychange", update);
  const lost = () => {
    cancelAnimationFrame(frameId);
    container.style.removeProperty("background-image");
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", update);

  return () => {
    disposed = true;
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", update);
    observer.disconnect();
    cancelAnimationFrame(frameId);
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("resize", handleResize);
    const released = new Set<THREE.BufferGeometry | THREE.Material>();
    scene.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
        released.add(object.geometry);
        for (const material of [object.material].flat()) released.add(material);
      }
    });
    released.forEach(resource => resource.dispose());
    renderer.dispose();
    canvas.remove();
    container.style.removeProperty("background-image");
  };
}
