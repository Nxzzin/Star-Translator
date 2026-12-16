// Star Translator: site de apresentação (teste).
// A janela de demonstração imita a instalação do app; os interruptores funcionam como no app.

(() => {
  // ---------------------------------------------------------------- interruptores
  document.querySelectorAll(".switch").forEach((sw) => {
    sw.addEventListener("click", () => {
      if (sw.disabled) return;
      sw.setAttribute("aria-checked", sw.getAttribute("aria-checked") === "true" ? "false" : "true");
      sw.dispatchEvent(new Event("change"));
    });
  });

  // StarStrings ligado: Strings Humoradas fica cinza e não pode ser mudada (como no app).
  const humor = document.getElementById("humor");
  const starStrings = document.getElementById("starstrings");
  const humorRow = document.getElementById("humor-row");
  const note = document.getElementById("lang-note");
  starStrings?.addEventListener("change", () => {
    const on = starStrings.getAttribute("aria-checked") === "true";
    humor.disabled = on;
    humorRow.classList.toggle("off", on);
    note.hidden = !on;
  });

  const isOn = (el) => el?.getAttribute("aria-checked") === "true";

  // ---------------------------------------------------------------- opções da janela de demonstração
  const demo = document.getElementById("demo");
  const menu = document.getElementById("demo-menu");
  const viewHome = document.getElementById("view-home");
  const viewOptions = document.getElementById("view-options");
  const optHumor = document.getElementById("opt-humor");
  const optStarStrings = document.getElementById("opt-starstrings");
  const optAdvanced = document.getElementById("opt-advanced");

  // A janela tem o tamanho real do app (560 × 540; 980 × 720 com as abas abertas ou na interface expandida).
  // Com as abas, ela cresce para a esquerda, por cima do texto do topo (como o app crescendo na tela), e só é
  // reduzida quando nem a largura toda do topo cabe. Ao voltar à tela inicial, ela encolhe e o texto reaparece.
  const frame = document.getElementById("demo-frame");
  const hero = frame?.closest(".hero");
  const fitDemo = () => {
    if (!demo || !frame) return;
    const big = demo.classList.contains("options-open") || demo.classList.contains("expanded");
    const w = big ? 980 : 560;
    const h = big ? 720 : 540;
    const column = frame.parentElement.clientWidth;
    const sideBySide = hero && getComputedStyle(hero).gridTemplateColumns.split(" ").length > 1;
    const room = big && sideBySide ? hero.clientWidth : column;
    const scale = Math.min(big ? 1 : 1.1, room / w);
    demo.style.transform = `scale(${scale})`;
    frame.style.width = `${w * scale}px`;
    frame.style.height = `${h * scale}px`;
    // alinhada à direita da coluna, avançando sobre o texto
    frame.style.marginLeft = big && sideBySide ? `${column - w * scale}px` : "";
    hero?.classList.toggle("demo-big", big && sideBySide);
  };
  fitDemo();
  if (frame) new ResizeObserver(fitDemo).observe(frame.parentElement);

  const setOptions = (open) => {
    viewOptions.hidden = !open;
    viewHome.hidden = open;
    demo.classList.toggle("options-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Voltar à tela inicial" : "Abrir painel de opções");
    fitDemo();
  };
  menu?.addEventListener("click", () => setOptions(viewOptions.hidden));

  // Abas (setas do teclado como numa lista de abas)
  const tabs = [...document.querySelectorAll("#view-options .tab")];
  const selectTab = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const shown = tabs.filter((t) => !t.hidden); // a aba Início só existe na interface expandida
      const at = shown.indexOf(tab);
      selectTab(shown[(at + step + shown.length) % shown.length], true);
    });
  });

  // ---------------------------------------------------------------- interface expandida
  // Abas sempre à esquerda; a tela inicial vira a aba Início, com o log à esquerda e piloto/canais/INSTALAR à direita.
  const tabHome = document.getElementById("tab-home");
  const panes = viewOptions?.querySelector(".panes");
  const countdownLayer = document.getElementById("demo-countdown");
  const expandedSwitches = [document.getElementById("opt-expanded"), document.getElementById("feature-expanded")];
  const setExpanded = (on) => {
    expandedSwitches.forEach((sw) => sw?.setAttribute("aria-checked", String(on)));
    demo.classList.toggle("expanded", on);
    tabHome.hidden = !on;
    if (on) {
      panes.prepend(viewHome);
      demo.classList.remove("options-open");
      viewOptions.hidden = false;
      selectTab(tabHome);
    } else {
      demo.insertBefore(viewHome, countdownLayer);
      tabHome.setAttribute("aria-selected", "false");
      // como no app: ao desligar, continua nas opções, na aba Configurações
      selectTab(document.getElementById("tab-settings"));
      setOptions(true);
    }
    fitDemo();
  };
  document.getElementById("opt-expanded")?.addEventListener("change", (e) => setExpanded(isOn(e.currentTarget)));
  document.getElementById("feature-expanded")?.addEventListener("change", (e) => {
    setExpanded(isOn(e.currentTarget));
    if (isOn(e.currentTarget)) frame.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  });
  // Pastas (cartão Canais): leva à aba Instalação
  document.getElementById("home-folders")?.addEventListener("click", () => selectTab(document.getElementById("tab-install")));

  // Canais: o liga/desliga da tela inicial e o da seleção avançada são o mesmo
  const channelSwitches = (name) => document.querySelectorAll(`[data-channel="${name}"], [data-home-channel="${name}"]`);
  const refreshChannel = (name) => {
    const on = isOn(document.querySelector(`[data-channel="${name}"]`));
    document.querySelectorAll(`[data-status="${name}"]`).forEach((el) => (el.textContent = on ? "PTBR · 16/12 19:39" : "tradução desativada"));
    document.querySelectorAll(`[data-installed="${name}"]`).forEach((el) => {
      el.textContent = on ? "PTBR · versão de 16/12/2026 19:39" : "tradução desativada";
      el.classList.toggle("off", !on);
      el.previousElementSibling.previousElementSibling.classList.toggle("on", on);
    });
    document.querySelectorAll(`[data-home-channel="${name}"]`).forEach((sw) => sw.parentElement.querySelector(".dot").classList.toggle("on", on));
  };
  document.querySelectorAll("[data-channel], [data-home-channel]").forEach((sw) =>
    sw.addEventListener("change", () => {
      const name = sw.dataset.channel ?? sw.dataset.homeChannel;
      channelSwitches(name).forEach((other) => other.setAttribute("aria-checked", sw.getAttribute("aria-checked")));
      refreshChannel(name);
    }));

  // Seleção avançada: uma pasta só ou uma pasta por canal
  optAdvanced?.addEventListener("change", () => {
    document.getElementById("opt-root").hidden = optAdvanced.checked;
    document.getElementById("opt-channels").hidden = !optAdvanced.checked;
  });

  // StarStrings ligado: Strings Humoradas fica cinza (como no app)
  optStarStrings?.addEventListener("change", () => {
    const on = isOn(optStarStrings);
    optHumor.disabled = on;
    document.getElementById("opt-humor-row").classList.toggle("off", on);
  });

  // Ferramentas, atalhos e botões das configurações: o botão mostra o que o app faria
  const toolSteps = {
    launcher: ["Instalando pelo winget…", 1400, "RSI Launcher instalado"],
    shaders: ["Apagando…", 900, "Cache de shaders apagado"],
    game: ["Abrindo…", 500, "Pasta do LIVE aberta"],
    shots: ["Abrindo…", 500, "Pasta ScreenShots aberta"],
    app: ["Abrindo…", 500, "Pasta do app aberta"],
    time: ["Sincronizando…", 1100, "Hora do Windows acertada"],
    tutorial: ["Abrindo…", 500, "No app, o passo a passo abre aqui"],
    reset: ["Limpando…", 900, "No app, ele reinicia do zero"],
  };
  document.querySelectorAll("[data-tool]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const original = btn.innerHTML;
      const [during, ms, after] = toolSteps[btn.dataset.tool];
      btn.disabled = true;
      btn.textContent = during;
      await new Promise((r) => setTimeout(r, ms));
      btn.textContent = after;
      await new Promise((r) => setTimeout(r, 1800));
      btn.innerHTML = original;
      btn.disabled = false;
    });
  });

  // Atualizações do app
  document.getElementById("opt-check-update")?.addEventListener("click", async () => {
    const status = document.getElementById("opt-update-status");
    status.textContent = "Verificando…";
    await new Promise((r) => setTimeout(r, 900));
    status.textContent = "Você está na versão mais recente.";
  });

  // ---------------------------------------------------------------- instalador rápido (.bat)
  // As mesmas versões e arquivos do instalador do Discord (Release "StarTranslator" do GitHub).
  const batBase = "https://github.com/Nxzzin/Star-Translator/releases/download/StarTranslator/";

  // Bandeiras em SVG (os emojis de bandeira viram letras no Windows). NF = logo da Nova Fronteira.
  const flag = (body) => `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${body}</svg>`;
  const flags = {
    br: flag('<rect width="30" height="20" fill="#229e45"/><path d="M15 2.5 27 10 15 17.5 3 10z" fill="#f8e509"/><circle cx="15" cy="10" r="4.2" fill="#2b49a3"/>'),
    de: flag('<rect width="30" height="6.67" fill="#1a1a1a"/><rect y="6.67" width="30" height="6.67" fill="#dd0000"/><rect y="13.33" width="30" height="6.67" fill="#ffce00"/>'),
    fr: flag('<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>'),
    it: flag('<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>'),
    es: flag('<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>'),
    nf: '<img class="flag flag-nf" src="assets/nf-logo.png" alt="" width="20" height="20">',
  };

  // As mesmas versões e arquivos do instalador do Discord.
  const bats = [
    { id: "nf", flag: "nf", lang: "BR", name: "Nova Fronteira", file: "NF.FastInstaller.bat", desc: "Versão da Nova Fronteira, com conteúdo meme da org na tradução" },
    { id: "ptbr", flag: "br", lang: "BR", name: "Github PTBR", file: "PTBR.FastInstaller.bat", desc: "Versão brasileira, repositório do Dymerz" },
    { id: "funbr", flag: "br", lang: "BR", name: "Variante com humor", file: "FUNBR.FastInstaller.bat", desc: "Bebidas e comidas brasileiras, apelidos de NPCs e erros divertidos" },
    { id: "ptu", flag: "nf", lang: "BR", name: "PTU PTBR", file: "PTU.FastInstaller.bat", desc: "Versão da Nova Fronteira para o PTU" },
    { id: "eptu", flag: "nf", lang: "BR", name: "EPTU PTBR", file: "EPTU.FastInstaller.bat", desc: "Versão da Nova Fronteira para o EPTU" },
    { id: "de", flag: "de", lang: "DE", name: "Alemão", file: "GERMAN.FastInstaller.bat", desc: "Versão alemã, repositório do Dymerz" },
    { id: "fr", flag: "fr", lang: "FR", name: "Francês", file: "FRENCH.FastInstaller.bat", desc: "Versão francesa, repositório do Dymerz" },
    { id: "it", flag: "it", lang: "IT", name: "Italiano", file: "ITALIAN.FastInstaller.bat", desc: "Versão italiana, repositório do Dymerz" },
    { id: "es", flag: "es", lang: "ES", name: "Espanhol", file: "SPANISH.FastInstaller.bat", desc: "Versão espanhola, repositório do Dymerz" },
  ];

  const pickerBtn = document.getElementById("bat-version");
  const list = document.getElementById("bat-list");
  const batResult = document.getElementById("bat-result");
  const optionHtml = (b) =>
    `${flags[b.flag]}<span class="opt-text"><span class="opt-name"><span class="opt-lang">${b.lang}</span>${b.name}</span><span class="opt-desc">${b.desc}</span></span>`;

  if (pickerBtn && list && batResult) {
    list.innerHTML = bats
      .map((b) => `<li role="option" id="opt-${b.id}" data-id="${b.id}" aria-selected="false">${optionHtml(b)}</li>`)
      .join("");
    const items = [...list.children];
    let active = -1;

    const open = () => {
      list.hidden = false;
      pickerBtn.setAttribute("aria-expanded", "true");
      const sel = items.findIndex((li) => li.getAttribute("aria-selected") === "true");
      focusItem(sel >= 0 ? sel : 0);
      list.focus();
    };
    const close = (refocus = true) => {
      list.hidden = true;
      pickerBtn.setAttribute("aria-expanded", "false");
      if (refocus) pickerBtn.focus();
    };
    const focusItem = (i) => {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach((li, n) => li.classList.toggle("active", n === active));
      list.setAttribute("aria-activedescendant", items[active].id);
      items[active].scrollIntoView({ block: "nearest" });
    };
    const choose = (i) => {
      const b = bats[i];
      items.forEach((li, n) => li.setAttribute("aria-selected", String(n === i)));
      pickerBtn.querySelector(".picker-value").innerHTML = optionHtml(b);
      document.getElementById("bat-desc").textContent = `${b.file} aplicará a última versão disponível desta tradução.`;
      const link = document.getElementById("bat-download");
      link.href = batBase + b.file;
      link.querySelector("span").textContent = `Baixar ${b.name}`;
      batResult.hidden = false;
      close();
    };

    pickerBtn.addEventListener("click", () => (list.hidden ? open() : close()));
    pickerBtn.addEventListener("keydown", (e) => {
      if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); open(); }
    });
    list.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); focusItem(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); focusItem(active - 1); }
      else if (e.key === "Home") { e.preventDefault(); focusItem(0); }
      else if (e.key === "End") { e.preventDefault(); focusItem(items.length - 1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
      else if (e.key === "Escape" || e.key === "Tab") close(e.key === "Escape");
    });
    items.forEach((li, i) => {
      li.addEventListener("click", () => choose(i));
      li.addEventListener("mousemove", () => active !== i && focusItem(i));
    });
    document.addEventListener("click", (e) => {
      if (!list.hidden && !e.target.closest("#bat-picker")) close(false);
    });
  }

  // ---------------------------------------------------------------- demonstração da instalação
  const button = document.getElementById("demo-install");
  const label = button?.querySelector("span");
  const log = document.getElementById("demo-log");
  const progress = document.getElementById("demo-progress");
  const bar = progress?.querySelector(".progress span");
  const speed = document.getElementById("demo-speed");
  const stepLabel = document.getElementById("demo-step");
  const pct = document.getElementById("demo-pct");
  if (!button || !label || !log || !progress || !bar || !speed) return;
  const phase = (name) => progress.querySelector(`[data-phase="${name}"]`);

  // As mesmas mensagens que o app escreve no log ao instalar, conforme as opções escolhidas no painel.
  // mb = quanto já foi baixado quando a linha aparece (para a velocidade embaixo da barra).
  // done = etapa que termina naquela linha (o círculo dela vira ✓): global.ini, Bobo da Corte e user.cfg.
  const buildSteps = () => {
    // canais encontrados (LIVE e PTU); o liga/desliga de cada um é o da tela inicial e da seleção avançada
    const channels = [...document.querySelectorAll("#opt-channels [data-channel]")]
      .filter((sw) => !sw.disabled)
      .map((sw) => ({ name: sw.dataset.channel, on: isOn(sw) }));
    const star = isOn(optStarStrings);
    const humorOn = !star && isOn(optHumor);
    const perChannel = 4.2; // MB baixados por canal
    const lines = [{ text: star ? "Iniciando StarStrings…" : "Iniciando atualização…", kind: "info", mb: 0 }];
    let downloaded = 0;
    for (const ch of channels) {
      if (!ch.on) {
        lines.push({ text: `[${ch.name}] Ignorado (${star ? "desativado" : "tradução desativada"}).`, kind: "info", mb: downloaded });
        continue;
      }
      downloaded += perChannel;
      lines.push({ text: `[${ch.name}] ${star ? "StarStrings atualizado!" : "Tradução atualizada!"}`, kind: "ok", mb: downloaded });
    }
    lines[lines.length - 1].done = "download";
    if (humorOn) lines.push({ text: "Rolando dados…", kind: "info", mb: downloaded, done: "joke" });
    for (const ch of channels.filter((c) => c.on)) lines.push({ text: `[${ch.name}] user.cfg ajustado.`, kind: "info", mb: downloaded });
    lines[lines.length - 1].done = "usercfg";
    return { humorOn, lines: lines.map((l, i) => ({ ...l, at: (i + 1) / lines.length })) };
  };

  // Ícones do log (a mesma família de linha 1.5 do resto da página).
  const icons = {
    ok: '<path d="m5 10 3.5 3.5L15 7"/>',
    warn: '<path d="M10 4 3 16h14z"/><path d="M10 9v3M10 14v.01"/>',
    info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v4M10 6.5v.01"/>',
  };

  const add = (text, kind) => {
    const li = document.createElement("li");
    li.className = kind;
    li.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true">${icons[kind]}</svg>`;
    li.append(text);
    log.appendChild(li);
    while (log.children.length > 7) log.firstElementChild.remove();
  };

  // O ritmo da demonstração é o da instalação (não é enfeite): roda no mesmo tempo com "reduzir movimento".
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const mb = (n) => `${n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;

  let running = false;
  let cancelled = false;

  // Como o app: durante a instalação o botão vira PARAR (vermelho) e a barra mostra o progresso.
  const setBusy = (busy) => {
    running = busy;
    button.classList.toggle("stop", busy);
    label.textContent = busy ? "PARAR" : "INSTALAR";
    progress.hidden = !busy;
    // como no app: as opções e os outros botões ficam travados durante a instalação
    menu.disabled = busy;
    document.getElementById("demo-uninstall").disabled = busy;
    document.getElementById("demo-launcher").disabled = busy;
  };

  const run = async () => {
    cancelled = false;
    setBusy(true);
    log.replaceChildren();
    bar.style.transform = "scaleX(0)";
    speed.textContent = "Verificando…";
    stepLabel.textContent = "Preparando…";
    pct.textContent = "0%";
    const { humorOn, lines } = buildSteps();
    progress.querySelectorAll(".phase").forEach((el) => el.classList.remove("done"));
    phase("joke").hidden = !humorOn; // o Bobo da Corte só existe com as Strings Humoradas

    let last = 0;
    for (const step of lines) {
      await wait(700);
      if (cancelled) {
        add("Atualização cancelada.", "warn");
        setBusy(false);
        return;
      }
      add(step.text, step.kind);
      stepLabel.textContent = step.text;
      pct.textContent = `${Math.round(step.at * 100)}%`;
      if (step.done) phase(step.done).classList.add("done");
      bar.style.transform = `scaleX(${step.at})`;
      if (step.mb > last) {
        speed.textContent = `${mb((step.mb - last) / 0.7)}/s  ·  ${mb(step.mb)} baixados`;
        last = step.mb;
      }
    }

    await wait(500);
    add("Concluído!", "ok");
    const openLauncher = document.getElementById("opt-open-launcher")?.checked;
    if (openLauncher) {
      const go = document.getElementById("opt-countdown")?.checked ? await countdown() : true;
      add(go ? "RSI Launcher aberto." : "Abertura do RSI Launcher cancelada.", go ? "ok" : "warn");
    }
    await wait(400);
    setBusy(false);
  };

  // Como no app: aviso de 10 s antes de abrir o RSI Launcher. Cancelar (vermelho), o X ou Esc cancelam;
  // "Abrir agora" adianta. Resolve true quando o Launcher abriria.
  const countdown = () => new Promise((resolve) => {
    const backdrop = document.getElementById("demo-countdown");
    const text = document.getElementById("countdown-text");
    const closes = document.getElementById("opt-close-launch")?.checked;
    const lead = closes ? "O RSI Launcher será aberto e o app fechará em " : "O RSI Launcher será aberto em ";
    let left = 10;
    const show = () => {
      text.replaceChildren(lead);
      const b = document.createElement("b");
      b.textContent = `${left} segundo${left === 1 ? "" : "s"}`;
      text.append(b, ".");
    };
    const done = (value) => {
      clearInterval(timer);
      document.removeEventListener("keydown", onKey);
      backdrop.hidden = true;
      button.focus({ preventScroll: true });
      resolve(value);
    };
    const onKey = (e) => { if (e.key === "Escape") done(false); };
    show();
    backdrop.hidden = false;
    document.getElementById("countdown-cancel").onclick = () => done(false);
    document.getElementById("countdown-x").onclick = () => done(false);
    document.getElementById("countdown-now").onclick = () => done(true);
    document.addEventListener("keydown", onKey);
    document.getElementById("countdown-now").focus({ preventScroll: true });
    const timer = setInterval(() => {
      left--;
      if (left <= 0) done(true);
      else show();
    }, 1000);
  });

  button.addEventListener("click", () => {
    if (running) cancelled = true; // PARAR
    else run();
  });

  // Desinstalar e RSI Launcher (como no app, só que sem mexer em nada)
  document.getElementById("demo-uninstall")?.addEventListener("click", () => {
    log.replaceChildren();
    add("A tradução foi removida de todos os canais e o user.cfg voltou para o inglês.", "ok");
  });
  document.getElementById("demo-launcher")?.addEventListener("click", () => add("Abrindo o RSI Launcher…", "info"));
})();

// Última atualização da tradução: data do último commit em Versions/NovaFronteira (API pública do GitHub).
(() => {
  const box = document.getElementById("last-update");
  const when = document.getElementById("last-update-when");
  if (!box || !when) return;

  const api = "https://api.github.com/repos/Nxzzin/Star-Translator/commits?path=Versions/NovaFronteira&per_page=1";

  // "agora mesmo", "há 3 minutos", "há 12 horas", "ontem", "há 3 dias", "há 2 semanas", "há 4 meses"…
  const ago = (date) => {
    const plural = (n, one, many) => `há ${n} ${n === 1 ? one : many}`;
    const minutes = Math.floor((Date.now() - date.getTime()) / 6e4);
    if (minutes < 1) return "agora mesmo";
    if (minutes < 60) return plural(minutes, "minuto", "minutos");
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return plural(hours, "hora", "horas");
    const days = Math.floor(hours / 24);
    if (days === 1) return "ontem";
    if (days < 14) return plural(days, "dia", "dias");
    if (days < 60) return plural(Math.floor(days / 7), "semana", "semanas");
    if (days < 730) return plural(Math.floor(days / 30), "mês", "meses");
    return plural(Math.floor(days / 365), "ano", "anos");
  };

  fetch(api, { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((commits) => {
      const iso = commits?.[0]?.commit?.committer?.date ?? commits?.[0]?.commit?.author?.date;
      if (!iso) return;
      when.textContent = ago(new Date(iso));
      box.hidden = false;
    })
    .catch(() => { /* sem rede ou limite da API: a linha continua escondida */ });
})();

// "Apoie o projeto" é uma faixa baixa no meio da página: o link centraliza ela na tela (o pulo normal do #apoie a
// deixa colada no topo).
(() => {
  const target = document.getElementById("apoie");
  if (!target) return;
  const center = (smooth) => target.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  document.querySelectorAll('a[href="#apoie"]').forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault();
      history.replaceState(null, "", "#apoie");
      center(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    }));
  if (location.hash === "#apoie") requestAnimationFrame(() => center(false));
})();
