const themes = [
  {
    title: "同じ質問を言い換えてみる",
    body: "LLM への質問の語尾だけを変えると、回答に違いは出るでしょうか。",
  },
  {
    title: "表記の違いを探す",
    body: "「頭痛」と「頭が痛い」をまとめて数えると、どんな情報が失われるでしょうか。",
  },
  {
    title: "選択肢の順番を入れ替える",
    body: "二択の質問で、先に書いたほうが選ばれやすくなっていないか確かめてみましょう。",
  },
  {
    title: "エラーを一つ起こしてみる",
    body: "API に必要な項目を一つ省いてみましょう。返ってきたメッセージから、直し方が分かりますか？",
  },
  {
    title: "昨日の実験を再現する",
    body: "残しておいたメモだけで、同じ条件でもう一度実験を始められますか？",
  },
  {
    title: "平均が同じ二人を探す",
    body: "五段階の評価で、毎回 3 を選ぶ人と 1 と 5 を交互に選ぶ人。違いを伝えるなら、どんな図を描きますか？",
  },
];

function setupHeroSlides() {
  const slides = document.querySelector(".hero-slides");
  const images = [...slides.querySelectorAll("img")];
  let current = images[0];
  let waiting = false;

  const ready = image => image.complete && image.naturalWidth > 0;

  function advance() {
    // まだ読み込めていない写真は飛ばし、次がなければ今の写真を残す。
    const index = images.indexOf(current);
    const next = [...images.slice(index + 1), ...images.slice(0, index)].find(ready);
    waiting = !next;
    if (!next) return;

    current.classList.remove("is-current", "is-first");
    if (ready(current)) current.classList.add("is-leaving");
    current = next;
    current.classList.add("is-current");
  }

  function updateImages() {
    if (waiting || (current.complete && !ready(current))) advance();
  }

  slides.addEventListener("animationend", event => {
    if (event.animationName === "zoom-out") advance();
    if (event.animationName === "dissolve") event.target.classList.remove("is-leaving");
  });
  images.forEach(image => {
    image.addEventListener("load", updateImages);
    image.addEventListener("error", updateImages);
  });
  updateImages();
}

function setupNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const header = document.querySelector(".site-header");
  const links = [...document.querySelectorAll(".nav a")];
  const sections = links.map(link => document.querySelector(link.hash));
  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
  });
  document.addEventListener("click", event => {
    if (!toggle.contains(event.target)) closeMenu();
  });
  header.addEventListener("focusout", event => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggle.focus();
    }
  });
  let previous;
  function updateCurrent() {
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = bottom ? sections.at(-1) :
      sections.filter(section => section.getBoundingClientRect().top <= header.offsetHeight + 32).pop();
    if (previous === current) return;
    previous = current;
    links.forEach((link, index) => {
      if (sections[index] === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateCurrent, { passive: true });
  window.addEventListener("resize", updateCurrent);
  new ResizeObserver(updateCurrent).observe(document.body);
  updateCurrent();
}

function setupWorkCarousel() {
  const track = document.querySelector(".work-track");
  const [previous, next] = document.querySelectorAll(".work-gallery button");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let destination;

  function updatePosition() {
    const left = destination ?? track.scrollLeft;
    previous.disabled = left <= 1;
    next.disabled = left + track.clientWidth >= track.scrollWidth - 1;
  }

  function slideWidth() {
    return track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
  }

  function stopSlide() {
    cancelAnimationFrame(frame);
    destination = undefined;
    track.classList.remove("is-sliding");
    updatePosition();
  }

  function move(direction, { from = destination ?? track.scrollLeft, animate = !reducedMotion.matches } = {}) {
    const step = slideWidth();
    const target = (Math.round(from / step) + direction) * step;
    const end = Math.max(0, Math.min(target, track.scrollWidth - track.clientWidth));
    if (end === destination) return;

    // 連打時は直前の行き先から枚数を数え、今見えている位置から滑らかに動かす。
    cancelAnimationFrame(frame);
    const start = track.scrollLeft;
    if (!animate || Math.abs(end - start) < 1) {
      track.scrollLeft = end;
      stopSlide();
      return;
    }
    destination = end;
    track.classList.add("is-sliding");
    updatePosition();
    const started = performance.now();
    function slide(now) {
      const t = Math.min(1, Math.max(0, (now - started) / 680));
      // 出だしに加速し、余韻を残しながら次の写真の位置で止まる。
      const eased = 1 - (1 - t) ** 3 * (1 + 3 * t);
      track.scrollLeft = start + (end - start) * eased;
      if (t < 1) frame = requestAnimationFrame(slide);
      else stopSlide();
    }
    frame = requestAnimationFrame(slide);
  }

  // 矢印を押したときは端末の視差設定にかかわらず、移動の方向を見せる。
  previous.addEventListener("click", () => move(-1, { animate: true }));
  next.addEventListener("click", () => move(1, { animate: true }));
  track.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    track.focus({ preventScroll: true });
    move(event.key === "ArrowRight" ? 1 : -1);
  });
  track.addEventListener("scroll", updatePosition, { passive: true });
  new ResizeObserver(stopSlide).observe(track);
  track.addEventListener("wheel", event => {
    if (destination !== undefined && (event.deltaX || event.shiftKey)) stopSlide();
  }, { passive: true });
  updatePosition();

  // タッチ操作はブラウザに任せ、マウスでつかんだ間だけ吸着を解除する。
  let drag;
  track.addEventListener("pointerdown", event => {
    if (destination !== undefined) stopSlide();
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft };
  });
  track.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id || !(event.buttons & 1)) return;
    const distance = drag.x - event.clientX;
    if (!track.hasPointerCapture(drag.id)) {
      if (Math.abs(distance) < 5) return;
      track.setPointerCapture(drag.id);
      track.classList.add("is-dragging");
    }
    track.scrollLeft = drag.left + distance;
  });
  function finishDrag(event) {
    if (event.pointerId !== drag?.id) return;
    const from = drag.left;
    const distance = track.scrollLeft - from;
    drag = null;
    track.classList.remove("is-dragging");
    // 短めのドラッグでも、元の写真に戻らず隣まで送る。
    if (Math.abs(distance) > 40 && Math.abs(distance) < slideWidth()) {
      move(Math.sign(distance), { from });
    }
  }
  track.addEventListener("pointerup", finishDrag);
  track.addEventListener("lostpointercapture", finishDrag);
}

function setupThemeLottery() {
  const button = document.querySelector("#theme-draw");
  const box = document.querySelector(".lot-box");
  const stick = box.querySelector(".lot-stick");
  const result = document.querySelector("#theme-result");
  const title = document.querySelector("#theme-title");
  const body = document.querySelector("#theme-body");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = -1;

  function play(element, frames, duration, easing = "ease-in-out") {
    if (!element.animate) return;
    const animation = element.animate(frames, { duration, easing });
    return animation.finished.catch(() => {}); // 中断されても次の状態に進める
  }

  async function draw() {
    const gentle = reducedMotion.matches;
    if (index === -1) {
      const day = Math.floor((Date.now() + 9 * 3600000) / 86400000);
      index = day % themes.length;
    } else {
      if (!gentle) await play(result, [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(10px) scale(.94)" },
      ], 200);
      result.hidden = true;
      box.hidden = false;
      index = (index + 1 + Math.floor(Math.random() * (themes.length - 1))) % themes.length;
    }

    // 視差効果を減らす設定でも、引いたときの筒の揺れと棒は残す。
    const tilt = gentle ? 9 : 15;
    const lift = gentle ? 0 : 9;
    const shake = [-1, 1, -.9, .9, -.7, .7].map((amount, i) => ({
      transform: `translateY(-${lift}px) rotate(${tilt * amount}deg)`,
      offset: (i + 1) * .095,
      easing: "ease-in-out",
    }));
    const duration = gentle ? 1100 : 1250;
    await Promise.all([
      play(box, [
        { opacity: 1, transform: "none" },
        ...shake,
        { transform: "none", offset: .67 },
        { opacity: 1, offset: .89 },
        { opacity: 0 },
      ], duration, "linear"),
      play(stick, [
        { transform: "scaleY(0)", offset: .61 },
        { transform: "scaleY(1)", offset: .79 },
        { transform: "scaleY(.94)" },
      ], duration, "linear"),
    ]);
    box.hidden = true;
    title.textContent = themes[index].title;
    body.textContent = themes[index].body;
    result.hidden = false;
    button.textContent = "もう一度引く";
    if (!gentle) await play(result, [
      { opacity: 0, transform: "translateY(-12px)", clipPath: "inset(0 0 85%)" },
      { opacity: 1, transform: "none", clipPath: "inset(0)" },
    ], 360);
  }

  button.addEventListener("click", async () => {
    if (button.hasAttribute("aria-disabled")) return;
    button.setAttribute("aria-disabled", "true");
    try {
      await draw();
    } finally {
      button.removeAttribute("aria-disabled");
    }
  });
}

function renderRepo(repo) {
  const row = document.createElement("article");
  const link = document.createElement("a");
  link.href = repo.html_url;
  link.textContent = repo.name;
  row.append(link);
  if (repo.description) {
    const description = document.createElement("p");
    description.textContent = repo.description;
    row.append(description);
  }
  const meta = document.createElement("p");
  meta.className = "meta";
  const updated = new Date(repo.updated_at).toLocaleDateString("ja-JP");
  const stars = repo.stargazers_count ? `★ ${repo.stargazers_count}` : "";
  meta.textContent = [repo.language, stars, `${updated} 更新`].filter(Boolean).join("　");
  row.append(meta);
  return row;
}

async function loadGitHubRepos() {
  const status = document.querySelector("#repo-status");
  try {
    const response = await fetch("https://api.github.com/users/s1300200/repos?sort=updated&per_page=12");
    if (!response.ok) throw new Error(response.status);
    const repos = (await response.json()).filter(repo => !repo.fork).slice(0, 6);
    document.querySelector("#repo-list").replaceChildren(...repos.map(renderRepo));
    status.textContent = repos.length ? "" : "公開リポジトリはありません。";
  } catch {
    status.textContent = "一覧を読み込めませんでした。GitHub でご覧ください。";
  }
}

setupHeroSlides();
setupNavigation();
setupWorkCarousel();
setupThemeLottery();
loadGitHubRepos();
