import * as THREE from "three";
import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";

const textureLoader = new THREE.TextureLoader();
const imageUrls = [
  "/images/LOGOS/pngaaa.com-3198697.webp",
  "/images/LOGOS/vecteezy_3d-rendering-general-user-interface-icon-concept-3d-render_55159157.webp",
  "/images/LOGOS/vecteezy_adobe-after-effects_42165834.webp",
  "/images/LOGOS/vecteezy_adobe-illustrator-logo-on-a-transparent-background_56850858.webp",
  "/images/LOGOS/vecteezy_adobe-premiere-pro-logo-with-transparent-background_56850746.webp",
  "/images/LOGOS/vecteezy_camera_1198753.webp",
  "/images/LOGOS/vecteezy_photoshop-3d-icon_42165846.webp",
];
const baseMaterials = imageUrls.map(
  () =>
    new THREE.MeshPhysicalMaterial({
      color: "#42464a",
      metalness: 0.5,
      roughness: 1,
      clearcoat: 0.1,
    })
);

function applyLogoColor(url: string, baseMaterial: THREE.MeshPhysicalMaterial) {
  textureLoader.load(
    url,
    (loadedTexture) => {
      const image = loadedTexture.image as HTMLImageElement;
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.height = 256;
      sampleCanvas.width = Math.max(
        1,
        Math.round((image.naturalWidth / image.naturalHeight) * sampleCanvas.height)
      );
      const sampleContext = sampleCanvas.getContext("2d", {
        willReadFrequently: true,
      });

      if (!sampleContext) {
        console.error(`Unable to prepare logo texture: ${url}`);
        loadedTexture.dispose();
        return;
      }

      sampleContext.drawImage(
        image,
        0,
        0,
        sampleCanvas.width,
        sampleCanvas.height
      );
      const { data } = sampleContext.getImageData(
        0,
        0,
        sampleCanvas.width,
        sampleCanvas.height
      );

      let red = 0;
      let green = 0;
      let blue = 0;
      let alphaTotal = 0;

      for (let y = 0; y < sampleCanvas.height; y += 1) {
        for (let x = 0; x < sampleCanvas.width; x += 1) {
          const pixel = (y * sampleCanvas.width + x) * 4;
          const alpha = data[pixel + 3];
          if (alpha === 0) continue;

          red += data[pixel] * alpha;
          green += data[pixel + 1] * alpha;
          blue += data[pixel + 2] * alpha;
          alphaTotal += alpha;
        }
      }

      if (alphaTotal === 0) {
        console.error(`Logo texture has no visible artwork: ${url}`);
        loadedTexture.dispose();
        return;
      }

      baseMaterial.color.setRGB(
        red / alphaTotal / 255,
        green / alphaTotal / 255,
        blue / alphaTotal / 255,
        THREE.SRGBColorSpace
      );

      loadedTexture.dispose();
    },
    undefined,
    (error) => {
      console.error(`Failed to load logo texture: ${url}`, error);
    }
  );
}

imageUrls.forEach((url, index) => applyLogoColor(url, baseMaterials[index]));

const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

const desktopSpheres = Array.from({ length: 30 }, () => ({
  scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
  materialIndex: Math.floor(Math.random() * imageUrls.length),
  position: [
    THREE.MathUtils.randFloatSpread(20),
    THREE.MathUtils.randFloatSpread(20) - 25,
    THREE.MathUtils.randFloatSpread(20) - 10,
  ] as [number, number, number],
}));

const mobileColumns = [-3.1, 0, 3.1];
const mobileRows = [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5];
const mobileSpheres = mobileRows.flatMap((y, rowIndex) =>
  mobileColumns.map((x, columnIndex) => {
    const index = rowIndex * mobileColumns.length + columnIndex;
    return {
      scale: 0.58,
      materialIndex: index % imageUrls.length,
      position: [
        x,
        y,
        -1 + ((index % 4) - 1.5) * 0.9,
      ] as [number, number, number],
    };
  })
);

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  material: THREE.MeshPhysicalMaterial;
  logoUrl: string;
  position: [number, number, number];
  isActive: boolean;
  isCompact: boolean;
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  material,
  logoUrl,
  position,
  isActive,
  isCompact,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);
  const logoRef = useRef<THREE.Mesh>(null);
  const logoTransform = useRef({
    cameraPosition: new THREE.Vector3(),
    bodyPosition: new THREE.Vector3(),
    bodyQuaternion: new THREE.Quaternion(),
    cameraQuaternion: new THREE.Quaternion(),
  });
  const logoTexture = useLoader(THREE.TextureLoader, logoUrl);
  logoTexture.colorSpace = THREE.SRGBColorSpace;
  logoTexture.anisotropy = 8;
  logoTexture.magFilter = THREE.LinearFilter;
  logoTexture.minFilter = THREE.LinearMipmapLinearFilter;
  logoTexture.generateMipmaps = true;
  logoTexture.needsUpdate = true;
  const aspect = logoTexture.image.width / logoTexture.image.height;
  const logoSize = scale * 0.72;
  const logoScale: [number, number, number] =
    aspect >= 1
      ? [logoSize, logoSize / aspect, 1]
      : [logoSize * aspect, logoSize, 1];

  useFrame(({ camera }, delta) => {
    const body = api.current;
    const logo = logoRef.current;
    if (!body || !logo) return;

    const transform = logoTransform.current;
    const translation = body.translation();
    const rotation = body.rotation();
    transform.bodyPosition.set(translation.x, translation.y, translation.z);
    camera.getWorldPosition(transform.cameraPosition);
    camera.getWorldQuaternion(transform.cameraQuaternion);
    transform.bodyQuaternion
      .set(rotation.x, rotation.y, rotation.z, rotation.w)
      .invert();
    vec
      .copy(transform.cameraPosition)
      .sub(transform.bodyPosition)
      .normalize()
      .applyQuaternion(transform.bodyQuaternion);

    logo.position.copy(vec).multiplyScalar(scale * 1.025);
    logo.quaternion
      .copy(transform.bodyQuaternion)
      .multiply(transform.cameraQuaternion);

    if (!isActive) return;
    delta = Math.min(0.1, delta);
    if (isCompact) {
      api.current?.applyTorqueImpulse(
        {
          x: delta * scale * 0.08,
          y: delta * scale * 0.12,
          z: delta * scale * 0.06,
        },
        true
      );
      return;
    }
    const motionScale = isCompact ? 0.28 : 1;
    const impulse = vec
      .copy(body.translation())
      .normalize()
      .multiply(
        new THREE.Vector3(
          -50 * delta * scale * motionScale,
          -150 * delta * scale * motionScale,
          -50 * delta * scale * motionScale
        )
      );

    api.current?.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={position}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={sphereGeometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
      <mesh ref={logoRef} renderOrder={1}>
        <planeGeometry args={[logoScale[0], logoScale[1]]} />
        <meshBasicMaterial
          map={logoTexture}
          transparent
          alphaTest={0.02}
          depthWrite={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    const targetVec = vec.lerp(
      new THREE.Vector3(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );
    ref.current?.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const [isActive, setIsActive] = useState(false);
  const [isCompact, setIsCompact] = useState(window.innerWidth <= 900);
  const canvasSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 900px)");
    const handleResize = () => setIsCompact(compactQuery.matches);
    compactQuery.addEventListener("change", handleResize);
    handleResize();
    return () => compactQuery.removeEventListener("change", handleResize);
  }, []);

  useEffect(() => {
    const section = canvasSectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { rootMargin: "100px 0px", threshold: 0.12 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const sphereSet = isCompact ? mobileSpheres : desktopSpheres;

  return (
    <div ref={canvasSectionRef} className="tech-canvas-wrap">
      <Canvas
        frameloop={isActive ? "always" : "demand"}
        dpr={isCompact ? [1, 1.35] : [1, 1.75]}
        shadows={!isCompact}
        gl={{ alpha: true, stencil: false, depth: false, antialias: false }}
        camera={{
          position: [0, 0, 20],
          fov: isCompact ? 36 : 32.5,
          near: 1,
          far: 100,
        }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
        className="tech-canvas"
        fallback={<div className="techstack-fallback">3D rendering unavailable</div>}
      >
        <ambientLight intensity={1} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[0, 5, -4]} intensity={2} />
        <Physics gravity={[0, 0, 0]}>
          <Pointer isActive={isActive} />
          {sphereSet.map((props, i) => (
            <SphereGeo
              key={i}
              {...props}
              material={baseMaterials[props.materialIndex]}
              logoUrl={imageUrls[props.materialIndex]}
              isActive={isActive}
              isCompact={isCompact}
            />
          ))}
        </Physics>
        <Environment
          files="/models/char_enviorment.hdr"
          environmentIntensity={0.5}
          environmentRotation={[0, 4, 2]}
        />
        <EffectComposer enableNormalPass={false}>
          <N8AO color="#0f002c" aoRadius={2} intensity={1.15} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default TechStack;
