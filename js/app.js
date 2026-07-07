(() => {
  "use strict";

  const PAGE_SIZE = 24;
  const STORAGE_FAV = "fitness_favorites";
  const STORAGE_WORKOUT = "fitness_workout";

  const LABELS = {
    category: {
      "upper arms": "上臂",
      "upper legs": "大腿",
      back: "背部",
      waist: "腰腹",
      chest: "胸部",
      shoulders: "肩部",
      "lower legs": "小腿",
      "lower arms": "前臂",
      cardio: "有氧",
      neck: "颈部",
    },
    equipment: {
      "body weight": "自重",
      dumbbell: "哑铃",
      cable: "绳索",
      barbell: "杠铃",
      "leverage machine": "器械",
      band: "弹力带",
      "smith machine": "史密斯机",
      kettlebell: "壶铃",
      weighted: "负重",
      "stability ball": "瑜伽球",
      "ez barbell": "EZ杠",
      "medicine ball": "药球",
      "olympic barbell": "奥杠",
      "bosu ball": "波速球",
      "resistance band": "阻力带",
      "assisted": "辅助",
      "wheel roller": "健腹轮",
      rope: "战绳",
      tire: "轮胎",
      "trap bar": "六角杠",
      sled: "雪橇",
      hammer: "锤",
      roller: "泡沫轴",
    },
    target: {
      abs: "腹肌",
      biceps: "肱二头肌",
      triceps: "肱三头肌",
      delts: "三角肌",
      lats: "背阔肌",
      glutes: "臀肌",
      quads: "股四头肌",
      hamstrings: "腘绳肌",
      calves: "小腿肌",
      traps: "斜方肌",
      forearms: "前臂",
      "pectorals": "胸肌",
      "serratus anterior": "前锯肌",
      "levator scapulae": "肩胛提肌",
      "upper back": "上背",
      "spine": "脊柱",
      "cardiovascular system": "心肺",
      adductors: "内收肌",
      abductors: "外展肌",
    },
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  let exercises = [];
  let filtered = [];
  let rendered = 0;
  let currentTab = "library";
  let currentDetail = null;
  let filters = { category: "", equipment: "", target: "" };
  let searchQuery = "";

  const els = {
    totalCount: $("#total-count"),
    searchInput: $("#search-input"),
    filterToggle: $("#filter-toggle"),
    filterPanel: $("#filter-panel"),
    filterCategory: $("#filter-category"),
    filterEquipment: $("#filter-equipment"),
    filterTarget: $("#filter-target"),
    filterReset: $("#filter-reset"),
    activeFilters: $("#active-filters"),
    grid: $("#exercise-grid"),
    loadMore: $("#load-more"),
    emptyState: $("#empty-state"),
    emptyReset: $("#empty-reset"),
    favGrid: $("#fav-grid"),
    favEmpty: $("#fav-empty"),
    favBadge: $("#fav-badge"),
    workoutList: $("#workout-list"),
    workoutEmpty: $("#workout-empty"),
    workoutStats: $("#workout-stats"),
    workoutDone: $("#workout-done"),
    workoutTotal: $("#workout-total"),
    workoutBadge: $("#workout-badge"),
    clearWorkout: $("#clear-workout"),
    detailOverlay: $("#detail-overlay"),
    detailBack: $("#detail-back"),
    detailFav: $("#detail-fav"),
    detailGif: $("#detail-gif"),
    detailPlaceholder: $("#detail-placeholder"),
    detailName: $("#detail-name"),
    detailTags: $("#detail-tags"),
    detailMeta: $("#detail-meta"),
    detailSteps: $("#detail-steps"),
    addToWorkout: $("#add-to-workout"),
  };

  function label(map, key) {
    return LABELS[map]?.[key] || key;
  }

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_FAV) || "[]");
    } catch {
      return [];
    }
  }

  function setFavorites(ids) {
    localStorage.setItem(STORAGE_FAV, JSON.stringify(ids));
    updateBadges();
  }

  function getWorkout() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_WORKOUT) || "[]");
    } catch {
      return [];
    }
  }

  function setWorkout(items) {
    localStorage.setItem(STORAGE_WORKOUT, JSON.stringify(items));
    updateBadges();
    renderWorkout();
  }

  function gifPath(ex) {
    if (ex.gif_url) return ex.gif_url;
    if (ex.media_id) return `assets/gifs/${ex.media_id}.gif`;
    return "";
  }

  function getSteps(ex) {
    if (ex.instruction_steps?.zh?.length) return ex.instruction_steps.zh;
    if (ex.instructions?.zh) {
      return ex.instructions.zh.split(/[。.!]\s*/).filter(Boolean);
    }
    return [];
  }

  function applyFilters() {
    const q = searchQuery.toLowerCase().trim();
    filtered = exercises.filter((ex) => {
      if (filters.category && ex.category !== filters.category) return false;
      if (filters.equipment && ex.equipment !== filters.equipment) return false;
      if (filters.target && ex.target !== filters.target) return false;
      if (!q) return true;
      const hay = [
        ex.name,
        ex.category,
        ex.equipment,
        ex.target,
        ex.muscle_group,
        ...(ex.secondary_muscles || []),
        ex.instructions?.zh,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
    rendered = 0;
    els.grid.innerHTML = "";
    renderMore();
    updateActiveFilters();
  }

  function renderMore() {
    const slice = filtered.slice(rendered, rendered + PAGE_SIZE);
    const frag = document.createDocumentFragment();

    slice.forEach((ex) => frag.appendChild(createCard(ex)));

    els.grid.appendChild(frag);
    rendered += slice.length;

    const hasMore = rendered < filtered.length;
    els.loadMore.hidden = !hasMore;
    els.emptyState.hidden = filtered.length > 0;
  }

  function createCard(ex) {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = ex.id;

    const src = gifPath(ex);
    const media = document.createElement("div");
    media.className = "card-media";

    if (src) {
      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = ex.name;
      img.src = src;
      img.onerror = () => {
        img.replaceWith(Object.assign(document.createElement("div"), {
          className: "no-gif",
          textContent: "💪",
        }));
      };
      media.appendChild(img);
    } else {
      media.innerHTML = '<div class="no-gif">💪</div>';
    }

    const body = document.createElement("div");
    body.className = "card-body";
    body.innerHTML = `
      <div class="card-name">${ex.name}</div>
      <div class="card-tags">
        <span class="tag">${label("category", ex.category)}</span>
        <span class="tag">${label("equipment", ex.equipment)}</span>
      </div>`;

    card.appendChild(media);
    card.appendChild(body);
    card.addEventListener("click", () => openDetail(ex.id));
    return card;
  }

  function openDetail(id) {
    const ex = exercises.find((e) => e.id === id);
    if (!ex) return;
    currentDetail = ex;

    const src = gifPath(ex);
    if (src) {
      els.detailGif.src = src;
      els.detailGif.hidden = false;
      els.detailPlaceholder.hidden = true;
      els.detailGif.onerror = () => {
        els.detailGif.hidden = true;
        els.detailPlaceholder.hidden = false;
      };
    } else {
      els.detailGif.hidden = true;
      els.detailPlaceholder.hidden = false;
    }

    els.detailName.textContent = ex.name;
    els.detailTags.innerHTML = [
      label("category", ex.category),
      label("equipment", ex.equipment),
      label("target", ex.target),
    ]
      .map((t) => `<span class="tag">${t}</span>`)
      .join("");

    const secondary = (ex.secondary_muscles || [])
      .map((m) => label("target", m))
      .join("、");
    els.detailMeta.innerHTML = `
      <dl>
        <dt>目标肌群</dt><dd>${label("target", ex.target)}</dd>
        <dt>协同肌群</dt><dd>${secondary || "—"}</dd>
        <dt>肌群分类</dt><dd>${label("category", ex.category)}</dd>
        <dt>所需器械</dt><dd>${label("equipment", ex.equipment)}</dd>
      </dl>`;

    const steps = getSteps(ex);
    els.detailSteps.innerHTML = steps.length
      ? steps.map((s) => `<li>${s}</li>`).join("")
      : "<li>暂无中文说明</li>";

    updateDetailFav();
    updateAddButton();
    els.detailOverlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDetail() {
    els.detailOverlay.hidden = true;
    document.body.style.overflow = "";
    currentDetail = null;
  }

  function updateDetailFav() {
    if (!currentDetail) return;
    const favs = getFavorites();
    els.detailFav.classList.toggle("active", favs.includes(currentDetail.id));
  }

  function toggleFavorite() {
    if (!currentDetail) return;
    let favs = getFavorites();
    const id = currentDetail.id;
    if (favs.includes(id)) {
      favs = favs.filter((f) => f !== id);
    } else {
      favs.push(id);
    }
    setFavorites(favs);
    updateDetailFav();
    if (currentTab === "favorites") renderFavorites();
  }

  function updateAddButton() {
    if (!currentDetail) return;
    const workout = getWorkout();
    const inPlan = workout.some((w) => w.id === currentDetail.id);
    els.addToWorkout.classList.toggle("added", inPlan);
    els.addToWorkout.innerHTML = inPlan
      ? "✓ 已在训练中"
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>加入今日训练`;
  }

  function addToWorkout() {
    if (!currentDetail) return;
    let workout = getWorkout();
    if (workout.some((w) => w.id === currentDetail.id)) return;
    workout.push({ id: currentDetail.id, done: false });
    setWorkout(workout);
    updateAddButton();
    showToast("已加入今日训练");
  }

  function renderFavorites() {
    const favs = getFavorites();
    els.favGrid.innerHTML = "";
    els.favEmpty.hidden = favs.length > 0;

    favs.forEach((id) => {
      const ex = exercises.find((e) => e.id === id);
      if (ex) els.favGrid.appendChild(createCard(ex));
    });
  }

  function renderWorkout() {
    const workout = getWorkout();
    els.workoutList.innerHTML = "";
    els.workoutEmpty.hidden = workout.length > 0;
    els.workoutStats.hidden = workout.length === 0;

    let doneCount = 0;
    workout.forEach((item, idx) => {
      const ex = exercises.find((e) => e.id === item.id);
      if (!ex) return;
      if (item.done) doneCount++;

      const row = document.createElement("div");
      row.className = `workout-item${item.done ? " done" : ""}`;

      const src = gifPath(ex);
      row.innerHTML = `
        <div class="workout-check"></div>
        ${src ? `<img class="workout-thumb" src="${src}" alt="" loading="lazy" />` : '<div class="workout-thumb"></div>'}
        <div class="workout-info">
          <h4>${ex.name}</h4>
          <p>${label("target", ex.target)} · ${label("equipment", ex.equipment)}</p>
        </div>
        <button type="button" class="workout-remove" aria-label="移除">×</button>`;

      row.querySelector(".workout-check").addEventListener("click", () => {
        workout[idx].done = !workout[idx].done;
        setWorkout(workout);
      });
      row.querySelector(".workout-info").addEventListener("click", () => openDetail(ex.id));
      row.querySelector(".workout-remove").addEventListener("click", (e) => {
        e.stopPropagation();
        workout.splice(idx, 1);
        setWorkout(workout);
      });
      els.workoutList.appendChild(row);
    });

    els.workoutDone.textContent = doneCount;
    els.workoutTotal.textContent = workout.length;
  }

  function updateBadges() {
    const favs = getFavorites();
    const workout = getWorkout();
    els.favBadge.textContent = favs.length;
    els.favBadge.hidden = favs.length === 0;
    els.workoutBadge.textContent = workout.length;
    els.workoutBadge.hidden = workout.length === 0;
  }

  function buildFilterChips(container, field, values) {
    container.innerHTML = "";
    values.forEach((val) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `chip${filters[field] === val ? " active" : ""}`;
      chip.textContent = label(field === "category" ? "category" : field, val);
      chip.addEventListener("click", () => {
        filters[field] = filters[field] === val ? "" : val;
        buildAllChips();
        applyFilters();
      });
      container.appendChild(chip);
    });
  }

  function buildAllChips() {
    const cats = [...new Set(exercises.map((e) => e.category))].sort();
    const equips = [...new Set(exercises.map((e) => e.equipment))].sort();
    const targets = [...new Set(exercises.map((e) => e.target))].sort();
    buildFilterChips(els.filterCategory, "category", cats);
    buildFilterChips(els.filterEquipment, "equipment", equips);
    buildFilterChips(els.filterTarget, "target", targets);
  }

  function updateActiveFilters() {
    els.activeFilters.innerHTML = "";
    const tags = [];
    if (filters.category) tags.push({ field: "category", val: filters.category });
    if (filters.equipment) tags.push({ field: "equipment", val: filters.equipment });
    if (filters.target) tags.push({ field: "target", val: filters.target });

    tags.forEach(({ field, val }) => {
      const tag = document.createElement("span");
      tag.className = "active-tag";
      const lbl = label(field === "category" ? "category" : field, val);
      tag.innerHTML = `${lbl}<button type="button">×</button>`;
      tag.querySelector("button").addEventListener("click", () => {
        filters[field] = "";
        buildAllChips();
        applyFilters();
      });
      els.activeFilters.appendChild(tag);
    });

    const hasFilter = tags.length > 0 || searchQuery;
    els.filterToggle.classList.toggle("active", hasFilter);
  }

  function switchTab(tab) {
    currentTab = tab;
    $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
    $("#view-library").hidden = tab !== "library";
    $("#view-favorites").hidden = tab !== "favorites";
    $("#view-workout").hidden = tab !== "workout";

    if (tab === "favorites") renderFavorites();
    if (tab === "workout") renderWorkout();

    const header = $(".header");
    header.style.display = tab === "library" ? "" : "none";
  }

  function resetFilters() {
    filters = { category: "", equipment: "", target: "" };
    searchQuery = "";
    els.searchInput.value = "";
    buildAllChips();
    applyFilters();
  }

  let toastTimer;
  function showToast(msg) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.style.cssText =
        "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#00e676;color:#000;padding:10px 24px;border-radius:8px;font-size:14px;font-weight:600;z-index:200;pointer-events:none;transition:opacity .3s";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = "1";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.opacity = "0"; }, 1800);
  }

  function bindEvents() {
    let searchTimer;
    els.searchInput.addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        searchQuery = e.target.value;
        applyFilters();
      }, 250);
    });

    els.filterToggle.addEventListener("click", () => {
      const hidden = els.filterPanel.hidden;
      els.filterPanel.hidden = !hidden;
    });

    els.filterReset.addEventListener("click", resetFilters);
    els.emptyReset.addEventListener("click", resetFilters);

    els.loadMore.addEventListener("click", renderMore);

    const main = $(".main");
    main.addEventListener("scroll", () => {
      if (currentTab !== "library") return;
      const { scrollTop, scrollHeight, clientHeight } = main;
      if (scrollHeight - scrollTop - clientHeight < 200 && rendered < filtered.length) {
        renderMore();
      }
    });

    $$(".tab").forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    });

    els.detailBack.addEventListener("click", closeDetail);
    els.detailFav.addEventListener("click", toggleFavorite);
    els.addToWorkout.addEventListener("click", addToWorkout);

    els.clearWorkout.addEventListener("click", () => {
      if (getWorkout().length && confirm("确定清空今日训练？")) {
        setWorkout([]);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.detailOverlay.hidden) closeDetail();
    });
  }

  async function init() {
    bindEvents();
    showSkeletons();

    try {
      const res = await fetch("data/exercises.json");
      if (!res.ok) throw new Error("加载失败");
      exercises = await res.json();
      els.totalCount.textContent = exercises.length;
      buildAllChips();
      applyFilters();
      updateBadges();
      renderWorkout();
    } catch (err) {
      els.grid.innerHTML = `<div class="empty-state"><p>数据加载失败，请通过本地服务器打开</p><p class="hint">python -m http.server 8080</p></div>`;
      console.error(err);
    }
  }

  function showSkeletons() {
    els.grid.innerHTML = Array(6)
      .fill('<div class="skeleton"></div>')
      .join("");
  }

  init();
})();
