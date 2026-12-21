
/* =========================================================
   TAIBA BUGGY ADVENTURE
   CINEMATIC INTERACTIVE ENGINE
   THREE.JS + SCROLL ANIMATION + 3D EXPERIENCE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  "use strict";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  document.body.classList.add("loading");

  /* =====================================================
     01 — PRELOADER
  ===================================================== */

  const loader = document.getElementById("loader");
  const progress = document.getElementById("loaderProgress");

  let loadingProgress = 0;
  let pageLoaded = false;
  const startTime = Date.now();

  function animateLoader() {
    if (!progress || !loader) return;

    if (!pageLoaded) {
      loadingProgress = Math.min(loadingProgress + 1.5, 88);
    } else {
      loadingProgress = Math.min(loadingProgress + 4, 100);
    }

    progress.style.width = loadingProgress + "%";

    if (loadingProgress < 100) {
      requestAnimationFrame(animateLoader);
    } else {
      setTimeout(() => {
        loader.classList.add("hidden");
        document.body.classList.remove("loading");

        revealHero();
      }, 350);
    }
  }

  function revealHero() {
    document.querySelectorAll(".hero .reveal").forEach((element, index) => {
      setTimeout(() => {
        element.classList.add("visible");
      }, index * 180);
    });
  }

  requestAnimationFrame(animateLoader);

  function finishLoading() {
    if (Date.now() - startTime < 900) {
      setTimeout(finishLoading, 200);
      return;
    }

    pageLoaded = true;
  }

  if (document.readyState === "complete") {
    finishLoading();
  } else {
    window.addEventListener("load", finishLoading, { once: true });
  }

  /* =====================================================
     02 — HEADER SCROLL
  ===================================================== */

  const header = document.getElementById("header");

  function updateHeader() {
    if (!header) return;

    header.classList.toggle(
      "scrolled",
      window.scrollY > 70
    );
  }

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  updateHeader();

  /* =====================================================
     03 — MOBILE MENU
  ===================================================== */

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {
      menuToggle.classList.toggle("active");
      navigation.classList.toggle("active");
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        menuToggle.classList.remove("active");
        navigation.classList.remove("active");
      });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) {
        menuToggle.classList.remove("active");
        navigation.classList.remove("active");
      }
    });

  }

  /* =====================================================
     04 — SCROLL REVEAL
  ===================================================== */

  const revealElements = document.querySelectorAll(
    ".reveal:not(.hero .reveal)"
  );

  if ("IntersectionObserver" in window && !reducedMotion) {

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            observer.unobserve(entry.target);
          }

        });

      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px"
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });
  }

  /* =====================================================
     05 — CUSTOM CURSOR
  ===================================================== */

  const cursor = document.getElementById("cursor");
  const cursorOutline = document.getElementById("cursorOutline");

  if (
    cursor &&
    cursorOutline &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !reducedMotion
  ) {

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let outlineX = mouseX;
    let outlineY = mouseY;

    window.addEventListener("mousemove", event => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      cursor.style.left = mouseX + "px";
      cursor.style.top = mouseY + "px";
    });

    function animateCursor() {

      outlineX += (mouseX - outlineX) * 0.13;
      outlineY += (mouseY - outlineY) * 0.13;

      cursorOutline.style.left = outlineX + "px";
      cursorOutline.style.top = outlineY + "px";

      requestAnimationFrame(animateCursor);
    }

    animateCursor();

    document.querySelectorAll("a, button").forEach(element => {

      element.addEventListener("mouseenter", () => {
        cursorOutline.style.width = "58px";
        cursorOutline.style.height = "58px";
        cursorOutline.style.background = "rgba(232,213,180,.12)";
      });

      element.addEventListener("mouseleave", () => {
        cursorOutline.style.width = "34px";
        cursorOutline.style.height = "34px";
        cursorOutline.style.background = "transparent";
      });

    });

  }

  /* =====================================================
     06 — PARALLAX
  ===================================================== */

  const parallaxElements = document.querySelectorAll(
    ".manifesto-image, .hero-background"
  );

  let parallaxFrame = false;

  function updateParallax() {

    if (reducedMotion) return;

    const viewportHeight = window.innerHeight;

    parallaxElements.forEach(element => {

      const rect = element.parentElement.getBoundingClientRect();

      if (rect.bottom < 0 || rect.top > viewportHeight) return;

      const progress =
        (viewportHeight - rect.top) /
        (viewportHeight + rect.height);

      const movement = (progress - 0.5) * 65;

      element.style.backgroundPositionY =
        `calc(50% + ${movement}px)`;

    });

    parallaxFrame = false;
  }

  window.addEventListener("scroll", () => {

    if (!parallaxFrame) {
      requestAnimationFrame(updateParallax);
      parallaxFrame = true;
    }

  }, { passive: true });

  /* =====================================================
     07 — THREE.JS BUGGY 3D
  ===================================================== */

  const canvas = document.getElementById("buggyCanvas");

  if (canvas && typeof THREE !== "undefined") {

    let scene;
    let camera;
    let renderer;
    let buggy;
    let buggyBody;
    let wheels = [];
    let suspensionParts = [];

    let animationFrame;
    let mouseX = 0;
    let mouseY = 0;

    const clock = new THREE.Clock();

    const isMobile = window.innerWidth <= 700;

    try {

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(
        38,
        1,
        0.1,
        100
      );

      camera.position.set(5.8, 3.5, 7.2);
      camera.lookAt(0, 1, 0);

      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: "high-performance"
      });

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.8)
      );

      renderer.shadowMap.enabled = !isMobile;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      scene.add(new THREE.AmbientLight(0xffffff, 1.4));

      const sunlight = new THREE.DirectionalLight(
        0xffe3b0,
        2.2
      );

      sunlight.position.set(5, 8, 5);
      sunlight.castShadow = true;

      if (!isMobile) {
        sunlight.shadow.mapSize.set(1024, 1024);
      }

      scene.add(sunlight);

      const blueLight = new THREE.PointLight(
        0x5db9d0,
        1.6,
        15
      );

      blueLight.position.set(-5, 3, -3);
      scene.add(blueLight);

      /* MATERIALS */

      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x167f91,
        metalness: 0.42,
        roughness: 0.35
      });

      const darkMaterial = new THREE.MeshStandardMaterial({
        color: 0x17252a,
        metalness: 0.65,
        roughness: 0.42
      });

      const metalMaterial = new THREE.MeshStandardMaterial({
        color: 0xc5c9c5,
        metalness: 0.85,
        roughness: 0.23
      });

      const sandMaterial = new THREE.MeshStandardMaterial({
        color: 0xe6d5b8,
        roughness: 0.9
      });

      const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x8cc5d0,
        metalness: 0.2,
        roughness: 0.15,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide
      });

      const rubberMaterial = new THREE.MeshStandardMaterial({
        color: 0x151719,
        roughness: 0.9
      });

      const lightMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe7b5,
        emissive: 0xffd27d,
        emissiveIntensity: 2
      });

      /* HELPERS */

      function addBox(parent, material, position, scale, rotation = null) {

        const geometry = new THREE.BoxGeometry(
          scale[0],
          scale[1],
          scale[2]
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(...position);

        if (rotation) {
          mesh.rotation.set(...rotation);
        }

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        parent.add(mesh);

        return mesh;
      }

      function addCylinder(
        parent,
        material,
        radiusTop,
        radiusBottom,
        height,
        position,
        rotation = [0, 0, 0]
      ) {

        const geometry = new THREE.CylinderGeometry(
          radiusTop,
          radiusBottom,
          height,
          20
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(...position);
        mesh.rotation.set(...rotation);

        mesh.castShadow = true;

        parent.add(mesh);

        return mesh;
      }

      function addTube(parent, points, radius, material) {

        const curve = new THREE.CatmullRomCurve3(
          points.map(point =>
            new THREE.Vector3(...point)
          )
        );

        const geometry = new THREE.TubeGeometry(
          curve,
          20,
          radius,
          8,
          false
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.castShadow = true;
        parent.add(mesh);

        return mesh;
      }

      /* BUGGY GROUP */

      buggy = new THREE.Group();
      buggy.position.y = 0.4;

      scene.add(buggy);

      buggyBody = new THREE.Group();
      buggy.add(buggyBody);

      /* MAIN CHASSIS */

      addBox(
        buggyBody,
        darkMaterial,
        [0, 0.65, 0],
        [2.5, 0.18, 3.15]
      );

      addBox(
        buggyBody,
        bodyMaterial,
        [0, 0.95, 0],
        [2.15, 0.38, 2.5]
      );

      /* FRONT HOOD */

      addBox(
        buggyBody,
        bodyMaterial,
        [0, 1.22, -1.15],
        [1.95, 0.24, 0.85],
        [-0.1, 0, 0]
      );

      /* REAR ENGINE COVER */

      addBox(
        buggyBody,
        darkMaterial,
        [0, 1.1, 1.13],
        [1.65, 0.3, 0.75]
      );

      /* SEATS */

      for (let side of [-0.48, 0.48]) {

        addBox(
          buggyBody,
          darkMaterial,
          [side, 1.28, 0.28],
          [0.62, 0.72, 0.7],
          [-0.12, 0, 0]
        );

        addBox(
          buggyBody,
          darkMaterial,
          [side, 1.68, 0.48],
          [0.62, 0.16, 0.15]
        );

      }

      /* ROLL CAGE */

      const cageRadius = 0.055;

      addTube(
        buggyBody,
        [
          [-0.96, 1.2, 0.95],
          [-0.96, 2.4, 0.8],
          [-0.96, 2.55, 0.2],
          [-0.96, 2.45, -0.5]
        ],
        cageRadius,
        metalMaterial
      );

      addTube(
        buggyBody,
        [
          [0.96, 1.2, 0.95],
          [0.96, 2.4, 0.8],
          [0.96, 2.55, 0.2],
          [0.96, 2.45, -0.5]
        ],
        cageRadius,
        metalMaterial
      );

      addTube(
        buggyBody,
        [
          [-0.96, 2.45, -0.5],
          [-0.5, 2.55, -0.5],
          [0, 2.58, -0.5],
          [0.5, 2.55, -0.5],
          [0.96, 2.45, -0.5]
        ],
        cageRadius,
        metalMaterial
      );

      addTube(
        buggyBody,
        [
          [-0.96, 2.4, 0.8],
          [-0.5, 2.5, 0.8],
          [0, 2.52, 0.8],
          [0.5, 2.5, 0.8],
          [0.96, 2.4, 0.8]
        ],
        cageRadius,
        metalMaterial
      );

      addTube(
        buggyBody,
        [
          [-0.96, 1.2, 0.95],
          [-0.96, 1.2, -0.5]
        ],
        cageRadius,
        metalMaterial
      );

      addTube(
        buggyBody,
        [
          [0.96, 1.2, 0.95],
          [0.96, 1.2, -0.5]
        ],
        cageRadius,
        metalMaterial
      );

      /* WINDSCREEN */

      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.85, 0.035),
        glassMaterial
      );

      windshield.position.set(0, 2.0, -0.46);
      windshield.rotation.x = -0.15;

      buggyBody.add(windshield);

      /* WINDSCREEN FRAME */

      addTube(
        buggyBody,
        [
          [-0.92, 1.65, -0.43],
          [-0.92, 2.45, -0.43],
          [0.92, 2.45, -0.43],
          [0.92, 1.65, -0.43]
        ],
        0.035,
        metalMaterial
      );

      /* HEADLIGHTS */

      for (let side of [-0.73, 0.73]) {

        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 16, 16),
          lightMaterial
        );

        lamp.position.set(side, 1.18, -1.61);
        buggyBody.add(lamp);

        const lampRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.17, 0.025, 8, 24),
          metalMaterial
        );

        lampRing.position.copy(lamp.position);
        lampRing.rotation.x = Math.PI / 2;

        buggyBody.add(lampRing);

      }

      /* FRONT BUMPER */

      addTube(
        buggyBody,
        [
          [-1.12, 0.72, -1.65],
          [-1.15, 0.58, -1.85],
          [0, 0.58, -1.92],
          [1.15, 0.58, -1.85],
          [1.12, 0.72, -1.65]
        ],
        0.07,
        metalMaterial
      );

      /* WHEELS */

      const wheelPositions = [
        [-1.17, 0.55, -1.12],
        [1.17, 0.55, -1.12],
        [-1.17, 0.55, 1.1],
        [1.17, 0.55, 1.1]
      ];

      wheelPositions.forEach(position => {

        const wheelGroup = new THREE.Group();

        wheelGroup.position.set(...position);

        buggyBody.add(wheelGroup);

        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.56,
            0.56,
            0.34,
            32
          ),
          rubberMaterial
        );

        tire.rotation.z = Math.PI / 2;
        tire.castShadow = true;

        wheelGroup.add(tire);

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.29,
            0.29,
            0.36,
            24
          ),
          metalMaterial
        );

        rim.rotation.z = Math.PI / 2;
        wheelGroup.add(rim);

        const center = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.12,
            0.12,
            0.39,
            16
          ),
          darkMaterial
        );

        center.rotation.z = Math.PI / 2;
        wheelGroup.add(center);

        /* RIM SPOKES */

        for (let i = 0; i < 6; i++) {

          const angle = (i / 6) * Math.PI * 2;

          const spoke = addBox(
            wheelGroup,
            metalMaterial,
            [
              0,
              Math.cos(angle) * 0.17,
              Math.sin(angle) * 0.17
            ],
            [0.39, 0.045, 0.045],
            [angle, 0, 0]
          );

        }

        wheels.push(wheelGroup);

        /* SUSPENSION */

        const suspension = addCylinder(
          buggyBody,
          metalMaterial,
          0.045,
          0.045,
          0.65,
          [position[0] * 0.82, 0.65, position[2]],
          [0, 0, Math.PI / 2]
        );

        suspensionParts.push(suspension);

      });

      /* SIDE PANELS */

      for (let side of [-1, 1]) {

        addBox(
          buggyBody,
          bodyMaterial,
          [side * 1.08, 0.95, 0],
          [0.12, 0.25, 1.65]
        );

        addTube(
          buggyBody,
          [
            [side * 1.18, 0.75, -0.75],
            [side * 1.18, 0.75, 0],
            [side * 1.18, 0.75, 0.75]
          ],
          0.045,
          metalMaterial
        );

      }

      /* MIRRORS */

      for (let side of [-1, 1]) {

        addTube(
          buggyBody,
          [
            [side * 0.95, 1.75, -0.5],
            [side * 1.12, 1.88, -0.65]
          ],
          0.035,
          metalMaterial
        );

        addBox(
          buggyBody,
          darkMaterial,
          [side * 1.14, 1.9, -0.65],
          [0.12, 0.22, 0.28]
        );

      }

      /* STEERING WHEEL */

      const steeringWheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.035, 8, 32),
        darkMaterial
      );

      steeringWheel.position.set(0.45, 1.78, -0.18);
      steeringWheel.rotation.x = 0.8;

      buggyBody.add(steeringWheel);

      /* GROUND SHADOW */

      const shadowMaterial = new THREE.MeshBasicMaterial({
        color: 0x071c22,
        transparent: true,
        opacity: 0.23
      });

      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(2.1, 48),
        shadowMaterial
      );

      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;
      shadow.scale.set(1, 1.4, 1);

      scene.add(shadow);

      /* =====================================================
         BUGGY MOVEMENT
      ===================================================== */

      function resizeScene() {

        const rect = canvas.parentElement.getBoundingClientRect();

        const width = Math.max(rect.width, 1);
        const height = Math.max(rect.height, 1);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height, false);

        if (window.innerWidth <= 700) {
          camera.position.set(5.3, 3.8, 7.8);
          camera.lookAt(0, 1.2, 0);
        } else {
          camera.position.set(5.8, 3.5, 7.2);
          camera.lookAt(0, 1, 0);
        }

      }

      resizeScene();

      window.addEventListener("resize", resizeScene);

      window.addEventListener("mousemove", event => {

        mouseX =
          (event.clientX / window.innerWidth - 0.5) * 2;

        mouseY =
          (event.clientY / window.innerHeight - 0.5) * 2;

      }, { passive: true });

      let currentRotation = 0;
      let currentTilt = 0;

      function animateBuggy() {

        animationFrame = requestAnimationFrame(animateBuggy);

        const elapsed = clock.getElapsedTime();

        const sceneElement = document.getElementById("buggyScene");
        const heroElement = document.querySelector(".hero");

        if (!sceneElement || !heroElement) return;

        const heroRect = heroElement.getBoundingClientRect();

        if (
          heroRect.bottom < -100 ||
          heroRect.top > window.innerHeight + 100
        ) {
          renderer.render(scene, camera);
          return;
        }

        /* NATURAL MOVEMENT */

        const targetRotation =
          reducedMotion ? 0 : mouseX * 0.10;

        const targetTilt =
          reducedMotion ? 0 : mouseY * 0.045;

        currentRotation +=
          (targetRotation - currentRotation) * 0.035;

        currentTilt +=
          (targetTilt - currentTilt) * 0.035;

        buggy.rotation.y =
          currentRotation + Math.sin(elapsed * 0.45) * 0.035;

        buggy.rotation.z =
          currentTilt + Math.sin(elapsed * 1.5) * 0.012;

        buggy.position.y =
          0.4 + Math.sin(elapsed * 1.7) * 0.045;

        /* WHEEL ROTATION */

        wheels.forEach((wheel, index) => {

          wheel.rotation.x =
            Math.sin(elapsed * 1.5 + index) * 0.035;

        });

        /* BODY SUSPENSION */

        buggyBody.rotation.x =
          Math.sin(elapsed * 1.7) * 0.009;

        /* SCROLL ANIMATION */

        const scrollProgress = Math.min(
          Math.max(
            (window.scrollY / Math.max(heroElement.offsetHeight, 1)),
            0
          ),
          1
        );

        buggy.position.x =
          (reducedMotion ? 0 : scrollProgress * 0.65);

        buggy.position.y =
          0.4 +
          Math.sin(elapsed * 1.7) * 0.045 +
          scrollProgress * 0.12;

        renderer.render(scene, camera);

      }

      animateBuggy();

      /* CLEANUP */

      window.addEventListener("pagehide", () => {
        cancelAnimationFrame(animationFrame);
        renderer.dispose();
      }, { once: true });

    } catch (error) {

      console.error("Erro ao inicializar o buggy 3D:", error);

      canvas.style.display = "none";

    }

  } else {

    console.warn(
      "Three.js ou canvas não encontrado. Verifique o carregamento."
    );

  }

  /* =====================================================
     08 — CARD INTERACTIONS
  ===================================================== */

  document.querySelectorAll(
    ".destination-card, .experience-card, .gallery-item"
  ).forEach(card => {

    card.addEventListener("mouseenter", () => {
      card.classList.add("is-hovered");
    });

    card.addEventListener("mouseleave", () => {
      card.classList.remove("is-hovered");
    });

  });

  /* =====================================================
     09 — SMOOTH ANCHOR NAVIGATION
  ===================================================== */

  document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
      });

    });

  });

  /* =====================================================
     10 — PAGE READY
  ===================================================== */

  console.log(
    "%c TAIBA BUGGY ADVENTURE ",
    "background:#092D3B;color:#E8D5B4;padding:12px;font-size:16px;font-weight:bold;"
  );

  console.log(
    "Cinematic experience initialized."
  );

});

  /* =========================================================
     TAIBA BUGGY ADVENTURE
     CINEMATIC MOTION SYSTEM — V2
  ========================================================= */

  /* 01 — PROGRESSO DE ROLAGEM */

  const progressBar = document.createElement("div");
  progressBar.className = "page-progress";
  document.body.appendChild(progressBar);

  let progressTicking = false;

  function updatePageProgress() {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    progressBar.style.transform = `scaleX(${progress / 100})`;
    progressTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!progressTicking) {
      requestAnimationFrame(updatePageProgress);
      progressTicking = true;
    }
  }, { passive: true });

  updatePageProgress();


  /* 02 — PARTÍCULAS DE AREIA NO HERO */

  const hero = document.querySelector(".hero");

  if (hero && !reducedMotion) {
    const particleLayer = document.createElement("div");
    particleLayer.className = "sand-particles";
    particleLayer.setAttribute("aria-hidden", "true");
    hero.appendChild(particleLayer);

    const particleCount = window.innerWidth <= 700 ? 14 : 28;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("span");

      particle.className = "sand-particle";
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.setProperty(
        "--particle-duration",
        `${7 + Math.random() * 12}s`
      );
      particle.style.setProperty(
        "--particle-delay",
        `${Math.random() * -15}s`
      );
      particle.style.setProperty(
        "--particle-size",
        `${2 + Math.random() * 3}px`
      );

      particleLayer.appendChild(particle);
    }
  }


  /* 03 — BOTÕES MAGNÉTICOS */

  const magneticButtons = document.querySelectorAll(
    ".primary-button, .booking-button, .header-button"
  );

  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    magneticButtons.forEach(button => {
      button.addEventListener("mousemove", event => {
        const rect = button.getBoundingClientRect();

        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;

        button.style.transform =
          `translate(${x * 0.12}px, ${y * 0.18}px)`;
      });

      button.addEventListener("mouseleave", () => {
        button.style.transform = "";
      });
    });
  }


  /* 04 — INCLINAÇÃO 3D DOS CARDS */

  const tiltCards = document.querySelectorAll(
    ".destination-card, .experience-card, .gallery-item"
  );

  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    tiltCards.forEach(card => {
      card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 7;
        const rotateX = (0.5 - y) * 7;

        card.style.transform =
          `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }


  /* 05 — MOVIMENTO DE PROFUNDIDADE NAS IMAGENS */

  const depthImages = document.querySelectorAll(
    ".experience-image img, .destination-card img, .gallery-item img"
  );

  if (!reducedMotion) {
    let depthFrame = false;

    function updateImageDepth() {
      const viewport = window.innerHeight;

      depthImages.forEach(img => {
        const rect = img.getBoundingClientRect();

        if (rect.bottom < 0 || rect.top > viewport) return;

        const center = rect.top + rect.height / 2;
        const distance = (center - viewport / 2) / viewport;

        img.style.setProperty(
          "--depth-shift",
          `${distance * -13}px`
        );
      });

      depthFrame = false;
    }

    window.addEventListener("scroll", () => {
      if (!depthFrame) {
        requestAnimationFrame(updateImageDepth);
        depthFrame = true;
      }
    }, { passive: true });

    updateImageDepth();
  }


  /* 06 — REVELAÇÃO ESCALONADA DOS ELEMENTOS */

  const staggerGroups = document.querySelectorAll(
    ".experience-grid, .destination-grid, .gallery-grid"
  );

  if (!reducedMotion && "IntersectionObserver" in window) {
    const staggerObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const children = entry.target.children;

        Array.from(children).forEach((child, index) => {
          child.style.setProperty(
            "--stagger-delay",
            `${index * 150}ms`
          );

          child.classList.add("stagger-visible");
        });

        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });

    staggerGroups.forEach(group => staggerObserver.observe(group));
  }


  /* 07 — BRILHO QUE SEGUE O MOUSE */

  if (
    !reducedMotion &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    document.querySelectorAll(
      ".destination-card, .experience-card, .gallery-item"
    ).forEach(card => {
      card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();

        card.style.setProperty(
          "--mouse-x",
          `${event.clientX - rect.left}px`
        );

        card.style.setProperty(
          "--mouse-y",
          `${event.clientY - rect.top}px`
        );
      });
    });
  }


  /* 08 — ANIMAÇÃO DOS TÍTULOS DAS SEÇÕES */

  const animatedTitles = document.querySelectorAll(
    ".section-title, .manifesto h2, .booking h2"
  );

  if (!reducedMotion && "IntersectionObserver" in window) {
    const titleObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("title-animated");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.3 });

    animatedTitles.forEach(title => titleObserver.observe(title));
  }


  /* 09 — BOTÃO VOLTAR AO TOPO COM MOVIMENTO */

  const backTop = document.querySelector(".back-top");

  if (backTop) {
    backTop.addEventListener("click", event => {
      event.preventDefault();

      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });
  }


  /* 10 — MOVIMENTO SUAVE DO FUNDO */

  if (!reducedMotion && hero) {
    let heroFrame = false;

    window.addEventListener("scroll", () => {
      if (heroFrame) return;

      heroFrame = true;

      requestAnimationFrame(() => {
        const amount = Math.min(window.scrollY, hero.offsetHeight);

        const background = hero.querySelector(".hero-background");

        if (background) {
          background.style.setProperty(
            "--scroll-depth",
            `${amount * 0.18}px`
          );
        }

        heroFrame = false;
      });
    }, { passive: true });
  }

  console.log("TAIBA MOTION SYSTEM V2 — ACTIVE");
