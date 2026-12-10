/* 우리 집 비서 본부 — 어벤져스 히어로 SD(2등신) 피규어
 * 3D 오피스 배경(office-bg) 위에 겹쳐 그리는 투명 WebGL 레이어입니다.
 * 피규어는 도형(구·원기둥·상자·원환·별)만으로 만들고, 발끝이 y=0이 되게 세운 뒤
 * 배경 이미지의 % 좌표(가로 100 = 이미지 폭)에 맞춰 배치합니다.
 * 캐릭터: 이사장=토르, 개인일정=캡틴 아메리카, 땡이=스칼렛 위치, 또이=스파이더맨,
 *         또미=캡틴 마블, 행정=헐크, 미래기획=비전, 재무투자=아이언맨,
 *         특수임무=호크아이, 가족여행=닥터 스트레인지
 */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) {
    window.OfficeHeroes = { mount: function () { return null; } };
    return;
  }

  var IMG_W = 1402;
  var IMG_H = 1122;
  var WORLD_W = 100;                      /* 가로 100칸 = 이미지 폭 100% */
  var WORLD_H = WORLD_W * IMG_H / IMG_W;  /* 80.03칸 = 이미지 높이 */
  var MODEL_H = 1.66;                     /* 발끝 ~ 머리끝(로컬 단위) */

  /* ---------- 재질·도형 도우미 ---------- */
  function m(color, o) {
    var opts = { color: new T.Color(color), roughness: 0.62, metalness: 0.05 };
    if (o) { for (var k in o) { opts[k] = o[k]; } }
    return new T.MeshStandardMaterial(opts);
  }
  function em(color, k) {
    return new T.MeshStandardMaterial({
      color: new T.Color(color),
      emissive: new T.Color(color),
      emissiveIntensity: k == null ? 0.9 : k,
      roughness: 0.32,
      metalness: 0
    });
  }
  function add(parent, geo, mat, p, r, s) {
    var mesh = new T.Mesh(geo, mat);
    if (p) { mesh.position.set(p[0], p[1], p[2]); }
    if (r) { mesh.rotation.set(r[0], r[1], r[2]); }
    if (s) { mesh.scale.set(s[0], s[1], s[2]); }
    parent.add(mesh);
    return mesh;
  }
  function ball(parent, r, mat, p, s) { return add(parent, new T.SphereGeometry(r, 22, 16), mat, p, null, s); }
  function boxm(parent, w, h, d, mat, p, rot, s) { return add(parent, new T.BoxGeometry(w, h, d), mat, p, rot, s); }
  function cylm(parent, rt, rb, h, mat, p, rot, seg) { return add(parent, new T.CylinderGeometry(rt, rb, h, seg || 18), mat, p, rot); }
  function conem(parent, r, h, mat, p, rot, seg) { return add(parent, new T.ConeGeometry(r, h, seg || 18), mat, p, rot); }
  function tor(parent, r, tube, mat, p, rot, arc) { return add(parent, new T.TorusGeometry(r, tube, 10, 36, arc || Math.PI * 2), mat, p, rot); }
  function cap(parent, r, mat, p, rot, theta) {
    return add(parent, new T.SphereGeometry(r, 26, 18, 0, Math.PI * 2, 0, Math.PI * (theta || 0.6)), mat, p, rot);
  }

  /* 별(가슴·방패 엠블럼) */
  function starGeo(outer, inner) {
    var s = new T.Shape();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 ? inner : outer;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var x = Math.cos(a) * rr;
      var y = Math.sin(a) * rr;
      if (i === 0) { s.moveTo(x, y); } else { s.lineTo(x, y); }
    }
    s.closePath();
    var g = new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false });
    g.center();
    return g;
  }
  function star(parent, outer, inner, mat, p, rot) {
    return add(parent, starGeo(outer, inner), mat, p, rot);
  }

  /* ---------- 공통 몸(2등신: 큰 머리 + 짧고 통통한 몸) ---------- */
  function body(g, o) {
    var suit = m(o.suit);
    [-1, 1].forEach(function (s) {
      cylm(g, 0.082, 0.098, 0.27, m(o.legs || o.suit), [0.15 * s, 0.15, 0], null, 14);
      ball(g, 0.115, m(o.boots || o.legs || o.suit), [0.15 * s, 0.03, 0.04], [1, 0.62, 1.5]);
    });
    ball(g, 0.35, suit, [0, 0.5, 0], [1, 0.86, 0.8]);
    [-1, 1].forEach(function (s) {
      var arm = ball(g, 0.135, m(o.sleeve || o.suit), [0.36 * s, 0.52, 0.02], [0.82, 1.5, 0.82]);
      arm.rotation.z = -0.22 * s;
      ball(g, 0.105, m(o.gloves || o.sleeve || o.suit), [0.44 * s, 0.3, 0.06]);
    });
    cylm(g, 0.1, 0.1, 0.1, m(o.skin), [0, 0.73, 0], null, 12);
  }
  function head(g, o) {
    return ball(g, 0.52, m(o.face || o.skin || "#f2c9a4"), [0, 1.16, 0], [1, 0.96, 0.96]);
  }
  function hair(g, color, o) {
    o = o || {};
    var mat = m(color);
    cap(g, 0.575, mat, [0, 1.155, -0.03], [-(0.06 + (o.tilt || 0)), 0, 0], o.theta || 0.40);
    if (o.back) { ball(g, 0.44, mat, [0, 1.04, -0.2], [1.02, 0.92, 0.72]); }
    if (o.side) {
      [-1, 1].forEach(function (s) { ball(g, 0.2, mat, [0.45 * s, 0.94, 0.02], [0.78, 1.5, 0.78]); });
    }
    return mat;
  }
  function eyes(g, o) {
    o = o || {};
    var y = o.y || 1.2, z = o.z || 0.45, sx = o.x || 0.19, r = o.r || 0.135;
    [-1, 1].forEach(function (s) {
      ball(g, r, m("#ffffff", { roughness: 0.22 }), [sx * s, y, z], [1, 1.2, 0.55]);
      ball(g, r * 0.5, m(o.pupil || "#171a22", { roughness: 0.2 }), [sx * s, y - 0.005, z + r * 0.42], [1, 1.15, 0.4]);
    });
  }
  function smile(g, y, z, w, color) {
    boxm(g, w || 0.12, 0.022, 0.02, m(color || "#9a6455"), [0, y || 1.02, z || 0.47]);
  }
  function shadow(g, w) {
    var mat = new T.MeshBasicMaterial({ color: 0x1b2a44, transparent: true, opacity: 0.13, depthWrite: false });
    var s = add(g, new T.CircleGeometry(1, 26), mat, [0, 0.01, -0.04], null, [w || 0.52, 0.15, 1]);
    return s;
  }

  /* ---------- 캐릭터 ---------- */

  /* 이사장 — 토르: 날개 투구 · 금발 수염 · 빨간 망토 · 묠니르 */
  function thor(g) {
    shadow(g, 0.56);
    body(g, { suit: "#97a3b6", sleeve: "#8d99ad", skin: "#f0c39d", legs: "#3c4454", boots: "#2b3140", gloves: "#4a5262" });
    /* 가슴 은색 원반 4개 */
    [-0.15, 0.15].forEach(function (x) {
      [0, 0.15].forEach(function (dy) {
        cylm(g, 0.07, 0.07, 0.035, m("#d3dcea", { metalness: 0.65, roughness: 0.3 }), [x, 0.48 + dy, 0.28], [Math.PI / 2, 0, 0], 20);
      });
    });
    /* 빨간 망토 */
    boxm(g, 0.68, 0.8, 0.08, m("#b3242c"), [0, 0.42, -0.18], [0.05, 0, 0]);
    head(g, { skin: "#f0c39d" });
    hair(g, "#e3c47c", { theta: 0.44 });
    /* 금발 수염 */
    boxm(g, 0.32, 0.11, 0.07, m("#d9b871"), [0, 0.95, 0.42]);
    /* 은색 투구 + 날개 */
    cap(g, 0.6, m("#dde6f3", { metalness: 0.5, roughness: 0.32 }), [0, 1.17, -0.02], [-0.2, 0, 0], 0.5);
    [-1, 1].forEach(function (s) {
      boxm(g, 0.22, 0.12, 0.03, m("#eef4ff", { metalness: 0.5, roughness: 0.32 }), [0.58 * s, 1.3, 0.08], [0, 0.5 * s, 0.55 * s]);
    });
    eyes(g, { y: 1.17, r: 0.1 });
    /* 묠니르 */
    var hm = new T.Group();
    g.add(hm);
    hm.position.set(0.52, 0.2, 0.16);
    hm.rotation.set(0.1, 0, -0.4);
    boxm(hm, 0.27, 0.21, 0.21, m("#a9b5c6", { metalness: 0.62, roughness: 0.32 }), [0, 0.18, 0]);
    boxm(hm, 0.07, 0.3, 0.07, m("#6b4a2f"), [0, -0.08, 0]);
    boxm(hm, 0.1, 0.04, 0.1, m("#4a3320"), [0, -0.22, 0]);
  }

  /* 아빠(개인 일정) — 캡틴 아메리카: 별 · 방패 · 헬멧 날개 */
  function cap2(g) {
    shadow(g, 0.52);
    body(g, { suit: "#2b57c7", sleeve: "#2b57c7", skin: "#f4c8a4", legs: "#2b57c7", boots: "#a8322c", gloves: "#a8322c" });
    star(g, 0.14, 0.058, m("#f4f7ff"), [0, 0.56, 0.27]);
    boxm(g, 0.6, 0.07, 0.32, m("#a8322c"), [0, 0.25, 0], null, [1, 1, 0.5]);
    head(g, { skin: "#f4c8a4" });
    cap(g, 0.6, m("#2b57c7"), [0, 1.16, -0.02], [-0.3, 0, 0], 0.52);
    [-1, 1].forEach(function (s) {
      boxm(g, 0.15, 0.1, 0.03, m("#f4f7ff"), [0.5 * s, 1.3, 0.14], [0, 0.5 * s, 0.35 * s]);
    });
    eyes(g, { y: 1.18, z: 0.44, r: 0.115 });
    conem(g, 0.07, 0.08, m("#f4f7ff"), [0, 1.45, 0.3], [0, 0, 0]);
    smile(g, 1.03, 0.47, 0.12);
    /* 방패 */
    var sh = new T.Group();
    g.add(sh);
    sh.position.set(-0.55, 0.5, 0.14);
    sh.rotation.set(0, -0.42, 0.12);
    cylm(sh, 0.43, 0.43, 0.045, m("#c0272d", { metalness: 0.35, roughness: 0.4 }), [0, 0, 0], [Math.PI / 2, 0, 0], 32);
    cylm(sh, 0.32, 0.32, 0.05, m("#f4f7ff"), [0, 0, 0.012], [Math.PI / 2, 0, 0], 32);
    cylm(sh, 0.21, 0.21, 0.055, m("#c0272d"), [0, 0, 0.02], [Math.PI / 2, 0, 0], 32);
    cylm(sh, 0.13, 0.13, 0.06, m("#2b57c7"), [0, 0, 0.028], [Math.PI / 2, 0, 0], 32);
    star(sh, 0.1, 0.043, m("#f4f7ff"), [0, 0, 0.05]);
  }

  /* 땡이 — 스칼렛 위치: 적갈색 긴 머리 · 붉은 마법 */
  function witch(g) {
    shadow(g, 0.5);
    body(g, { suit: "#8d1b2c", sleeve: "#7d1626", skin: "#f8d7c3", legs: "#5d0f1c", boots: "#2a0a12", gloves: "#3b0d16" });
    boxm(g, 0.26, 0.36, 0.03, m("#3b0d16"), [0, 0.48, 0.27], null, [1, 1, 1]);
    head(g, { skin: "#f8d7c3" });
    hair(g, "#6e2318", { theta: 0.44, back: true, side: true });
    boxm(g, 0.3, 0.045, 0.04, m("#a8202f"), [0, 1.5, 0.27], [0.32, 0, 0]);
    eyes(g, { r: 0.12 });
    smile(g, 1.02, 0.47, 0.1, "#a8454d");
    [-1, 1].forEach(function (s) {
      ball(g, 0.125, em("#ff2f43", 1.1), [0.5 * s, 0.29, 0.14]);
      tor(g, 0.17, 0.012, em("#ff5a68", 0.9), [0.5 * s, 0.29, 0.12], [0.3, 0, 0.25 * s]);
    });
  }

  /* 또이 — 스파이더맨: 마스크 큰 렌즈 · 거미줄 */
  function spider(g) {
    shadow(g, 0.5);
    body(g, { suit: "#cc2b2b", sleeve: "#1e4bb8", skin: "#cc2b2b", legs: "#1e4bb8", boots: "#14161c", gloves: "#14161c" });
    ball(g, 0.09, m("#14161c"), [0, 0.6, 0.29], [1.1, 1.35, 0.5]);
    head(g, { face: "#cc2b2b" });
    [-1, 1].forEach(function (s) {
      var rim = ball(g, 0.2, m("#14161c"), [0.2 * s, 1.18, 0.38], [1.15, 0.95, 0.5]);
      rim.rotation.z = -0.22 * s;
      var lens = ball(g, 0.168, m("#f2f7ff", { roughness: 0.2 }), [0.2 * s, 1.18, 0.43], [1.15, 0.95, 0.5]);
      lens.rotation.z = -0.22 * s;
    });
    tor(g, 0.3, 0.006, m("#14161c"), [0, 1.22, 0.33], [0, 0, 0]);
    tor(g, 0.17, 0.005, m("#14161c"), [0, 1.45, 0.28], [0.55, 0, 0]);
  }

  /* 또미 — 캡틴 마블: 금발 크레스트 · 금빛 주먹 */
  function marvel(g) {
    shadow(g, 0.5);
    body(g, { suit: "#1a2a6b", sleeve: "#1a2a6b", skin: "#f8d7c3", legs: "#1a2a6b", boots: "#c0202b", gloves: "#c0202b" });
    star(g, 0.15, 0.062, m("#e6b23c", { metalness: 0.5, roughness: 0.35 }), [0, 0.56, 0.27]);
    boxm(g, 0.56, 0.06, 0.3, m("#c0202b"), [0, 0.25, 0], null, [1, 1, 0.5]);
    head(g, { skin: "#f8d7c3" });
    hair(g, "#f0cf72", { theta: 0.44, back: true });
    conem(g, 0.17, 0.32, m("#f0cf72"), [0, 1.62, 0.02], [-0.22, 0, 0]);
    eyes(g, { r: 0.12 });
    smile(g, 1.02, 0.47, 0.1, "#bf6c62");
    [-1, 1].forEach(function (s) {
      ball(g, 0.155, em("#ffd166", 1.0), [0.5 * s, 0.31, 0.12], [1, 1.1, 1]);
    });
  }

  /* 행정·혜택 지원국 — 헐크: 초록 괴력 · 보라 바지 */
  function hulk(g) {
    shadow(g, 0.58);
    body(g, { suit: "#5ec24a", sleeve: "#57b544", skin: "#5ec24a", gloves: "#4ba33b", legs: "#6b3fa0", boots: "#4a2a73" });
    /* 보라 바지 */
    boxm(g, 0.52, 0.16, 0.34, m("#6b3fa0"), [0, 0.3, 0], null, [1, 1, 0.62]);
    /* 가슴 근육 라인 */
    [-0.11, 0.11].forEach(function (x) {
      ball(g, 0.13, m("#6ad355"), [x, 0.56, 0.24], [1, 0.85, 0.7]);
    });
    head(g, { skin: "#5ec24a" });
    hair(g, "#2f6b25", { theta: 0.44 });
    /* 눈썹(화난 표정) */
    [-1, 1].forEach(function (s) {
      boxm(g, 0.16, 0.035, 0.03, m("#245016"), [0.19 * s, 1.34, 0.44], [0, 0, -0.22 * s]);
    });
    eyes(g, { r: 0.1, pupil: "#123a0d" });
    boxm(g, 0.16, 0.03, 0.03, m("#1f4a16"), [0, 0.98, 0.46]);
    /* 큰 어깨 */
    [-1, 1].forEach(function (s) {
      ball(g, 0.17, m("#5ec24a"), [0.36 * s, 0.62, 0.02], [1, 0.9, 1]);
    });
  }

  /* 미래기획실 — 비전: 이마 보석 · 노란 망토 */
  function vision(g) {
    shadow(g, 0.5);
    body(g, { suit: "#2f7d6d", sleeve: "#2f7d6d", skin: "#7fbfa8", legs: "#215a4f", boots: "#17443b", gloves: "#215a4f" });
    boxm(g, 0.36, 0.05, 0.03, m("#b2348a"), [0, 0.6, 0.28]);
    boxm(g, 0.64, 0.74, 0.07, m("#e8c34a"), [0, 0.44, -0.17], [0.05, 0, 0]);
    [-1, 1].forEach(function (s) {
      boxm(g, 0.14, 0.22, 0.42, m("#e8c34a"), [0.3 * s, 0.74, -0.02], [0, 0, 0.28 * s]);
    });
    head(g, { face: "#7fbfa8" });
    add(g, new T.OctahedronGeometry(0.075), em("#ffe066", 0.9), [0, 1.45, 0.4]);
    eyes(g, { r: 0.11, pupil: "#0d3f3a" });
    smile(g, 1.02, 0.47, 0.1, "#3f6b5f");
  }

  /* 재무투자전략실 — 아이언맨: 금색 페이스플레이트 · 아크 리액터 */
  function iron(g) {
    shadow(g, 0.5);
    body(g, { suit: "#b3251c", sleeve: "#b3251c", skin: "#b3251c", legs: "#8f1c15", boots: "#8f1c15", gloves: "#e3a93c" });
    boxm(g, 0.42, 0.18, 0.04, m("#e3a93c", { metalness: 0.75, roughness: 0.28 }), [0, 0.47, 0.28]);
    ball(g, 0.1, em("#57d8f5", 1.0), [0, 0.6, 0.3], [1, 1, 0.5]);
    tor(g, 0.135, 0.022, m("#f3dca6", { metalness: 0.85, roughness: 0.22 }), [0, 0.6, 0.29]);
    /* 금색 페이스플레이트 + 빨간 왕관 */
    head(g, { face: "#edb44e" });
    cap(g, 0.55, m("#b3251c", { metalness: 0.45, roughness: 0.35 }), [0, 1.16, -0.02], [-0.2, 0, 0], 0.42);
    [-1, 1].forEach(function (s) {
      boxm(g, 0.1, 0.24, 0.16, m("#b3251c", { metalness: 0.45, roughness: 0.35 }), [0.47 * s, 1.06, 0.1], [0, 0, 0.06 * s]);
      ball(g, 0.085, em("#bdf0ff", 1.0), [0.17 * s, 1.16, 0.47], [1.45, 0.65, 0.5]);
    });
    boxm(g, 0.16, 0.02, 0.02, m("#9a6a1c"), [0, 1.0, 0.47]);
    [-1, 1].forEach(function (s) {
      ball(g, 0.1, em("#9beeff", 1.2), [0.46 * s, 0.29, 0.14], [1, 1, 0.5]);
    });
  }

  /* 특수임무지원실 — 호크아이: 활 · 화살통 */
  function hawk(g) {
    shadow(g, 0.5);
    body(g, { suit: "#3a2352", sleeve: "#2a1a3d", skin: "#f0c8a0", legs: "#241633", boots: "#1b1026", gloves: "#1b1026" });
    tor(g, 0.085, 0.015, m("#c9a227"), [0, 0.58, 0.29]);
    boxm(g, 0.12, 0.32, 0.12, m("#4a3a22"), [0.12, 0.62, -0.26], [0, 0, 0.35]);
    [-0.05, 0, 0.05].forEach(function (dx) {
      cylm(g, 0.012, 0.012, 0.4, m("#cfc7b4"), [0.12 + dx, 0.86, -0.27], [0, 0, 0.35], 8);
      ball(g, 0.028, m("#b3261e"), [0.16 + dx, 1.0, -0.27], [1, 1.5, 1]);
    });
    head(g, { skin: "#f0c8a0" });
    hair(g, "#b98b52", { theta: 0.46 });
    boxm(g, 0.94, 0.13, 0.2, m("#3a2352"), [0, 1.25, 0.3]);
    eyes(g, { y: 1.24, z: 0.46, r: 0.1, pupil: "#243044" });
    smile(g, 1.02, 0.47, 0.1);
    /* 활 */
    var bow = new T.Group();
    g.add(bow);
    bow.position.set(-0.52, 0.36, 0.12);
    bow.rotation.set(0, 0.25, Math.PI * 0.45);
    tor(bow, 0.34, 0.022, m("#2b2f38", { metalness: 0.35, roughness: 0.5 }), [0, 0, 0], null, Math.PI * 1.1);
    cylm(bow, 0.006, 0.006, 0.62, m("#ddd6c4"), [0, 0, 0], null, 6);
  }

  /* 가족 여행 — 닥터 스트레인지: 망토 · 포털 링 */
  function strange(g) {
    shadow(g, 0.5);
    body(g, { suit: "#23438f", sleeve: "#23438f", skin: "#ecc3a2", legs: "#1b356f", boots: "#152a58", gloves: "#152a58" });
    tor(g, 0.12, 0.02, m("#d9b45a", { metalness: 0.6, roughness: 0.35 }), [0, 0.58, 0.29]);
    ball(g, 0.07, em("#6fe3a5", 0.9), [0, 0.58, 0.31], [1, 1, 0.5]);
    boxm(g, 0.7, 0.8, 0.09, m("#a31f2b"), [0, 0.44, -0.18], [0.05, 0, 0]);
    [-1, 1].forEach(function (s) {
      boxm(g, 0.13, 0.3, 0.36, m("#a31f2b"), [0.34 * s, 0.78, -0.04], [0, 0, 0.36 * s]);
    });
    head(g, { skin: "#ecc3a2" });
    hair(g, "#20242e", { theta: 0.44 });
    [-1, 1].forEach(function (s) {
      ball(g, 0.09, m("#d6d9de"), [0.4 * s, 1.31, 0.14], [1, 0.7, 0.7]);
    });
    boxm(g, 0.12, 0.05, 0.05, m("#2a2f3a"), [0, 0.96, 0.45]);
    boxm(g, 0.24, 0.035, 0.05, m("#2a2f3a"), [0, 1.05, 0.45]);
    eyes(g, { r: 0.11 });
    /* 포털 */
    var ring = new T.Group();
    g.add(ring);
    ring.position.set(0.66, 0.74, -0.06);
    ring.rotation.set(0.28, -0.5, 0.2);
    tor(ring, 0.34, 0.022, em("#f0b93c", 0.8), [0, 0, 0]);
    tor(ring, 0.27, 0.008, em("#ffe09a", 0.7), [0, 0, 0]);
  }

  var BUILDERS = {
    thor: thor, cap: cap2, witch: witch, spider: spider, marvel: marvel,
    hulk: hulk, vision: vision, iron: iron, hawk: hawk, strange: strange
  };

  /* ---------- 장면 ---------- */
  function mount(opts) {
    var canvas = opts.canvas;
    if (!canvas) { return null; }
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) {
      return null;
    }
    renderer.setClearAlpha(0);

    var scene = new T.Scene();
    var camera = new T.OrthographicCamera(-WORLD_W / 2, WORLD_W / 2, WORLD_H / 2, -WORLD_H / 2, 0.1, 400);
    camera.position.set(0, 0, 120);
    camera.lookAt(0, 0, 0);

    scene.add(new T.HemisphereLight(0xf2f8ff, 0x9fb8d8, 0.52));
    var key = new T.DirectionalLight(0xffffff, 1.05);
    key.position.set(7, 14, 18);
    scene.add(key);
    var fill = new T.DirectionalLight(0xbcd6ff, 0.20);
    fill.position.set(-12, 5, 9);
    scene.add(fill);
    /* 뒤쪽 밝은 유리·벽에서 피규어 윤곽을 떼어 주는 림 라이트 */
    var rim = new T.DirectionalLight(0xfff2d8, 0.42);
    rim.position.set(-6, 9, -12);
    scene.add(rim);
    /* 아래에서 살짝 받쳐 어두운 하체가 바닥에 묻히지 않게 */
    var bounce = new T.DirectionalLight(0xdce9ff, 0.22);
    bounce.position.set(2, -8, 10);
    scene.add(bounce);

    var items = [];
    (opts.heroes || []).forEach(function (h) {
      var build = BUILDERS[h.kind];
      if (!build) { return; }
      var g = new T.Group();
      build(g);
      var heightWorld = ((h.h || 8) / 100) * WORLD_H;
      g.scale.setScalar(heightWorld / MODEL_H);
      g.position.set((h.x / 100 - 0.5) * WORLD_W, (0.5 - h.y / 100) * WORLD_H, 0);
      g.rotation.y = h.ry || 0;
      scene.add(g);
      items.push({ g: g, baseY: g.position.y, phase: (items.length * 1.7) % (Math.PI * 2) });
    });

    function resize() {
      var w = canvas.clientWidth || 1;
      var hgt = canvas.clientHeight || 1;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, hgt, false);
    }
    resize();

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function draw(t) {
      if (!reduced && t) {
        items.forEach(function (it) {
          var s = Math.sin(t * 0.0016 + it.phase);
          it.g.position.y = it.baseY + s * 0.18;
          it.g.rotation.z = s * 0.02;
        });
      }
      renderer.render(scene, camera);
    }

    var running = true;
    var raf = null;
    function loop(t) {
      if (!running) { return; }
      draw(t);
      raf = window.requestAnimationFrame(loop);
    }

    function start() {
      if (raf !== null || reduced) { return; }
      raf = window.requestAnimationFrame(loop);
    }
    function stop() {
      if (raf !== null) { window.cancelAnimationFrame(raf); raf = null; }
    }

    draw(0);
    if (!reduced) { start(); }

    window.addEventListener("resize", function () { resize(); draw(performance.now()); });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); draw(performance.now()); }).observe(canvas);
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          running = en.isIntersecting;
          if (running) { start(); } else { stop(); }
        });
      }, { threshold: 0.05 }).observe(canvas);
    }

    return {
      count: items.length,
      render: function () { draw(performance.now()); },
      canvas: canvas
    };
  }

  window.OfficeHeroes = { mount: mount, builders: Object.keys(BUILDERS) };
})();
