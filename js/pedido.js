(() => {
  const DM = window.DM;
  const $ = (id) => document.getElementById(id);
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  const pedido = { nome: "", idade: "", tema: "", data: "", quantidade: "", detalhes: "" };
  const campos = [...document.querySelectorAll("[data-campo]")];

  /* ---------- Conteúdo vindo do config.js ---------- */
  document.querySelectorAll("[data-instagram]").forEach((a) => (a.href = DM.instagram));
  $("telefone").textContent = DM.telefone;
  document.querySelectorAll("[data-telefone]").forEach((el) => (el.textContent = DM.telefone));

  // O laço da abertura, reaproveitado (as cores vêm dos gradientes de lá).
  const laco = '<svg viewBox="0 0 320 230" aria-hidden="true">' + document.querySelector(".no").innerHTML.replace(/<defs>[\s\S]*<\/defs>/, "") + "</svg>";
  $("recado-laco").innerHTML = laco;

  DM.pecas.forEach((peca, i) => {
    const label = document.createElement("label");
    label.className = "peca";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "peca";
    input.value = i;
    const arco = document.createElement("span");
    arco.className = "peca-arco";
    if (peca.indeciso) label.classList.add("peca-indeciso");
    if (peca.foto) {
      const img = new Image(400, 500);
      img.loading = "lazy";
      img.alt = "";
      img.src = peca.foto;
      arco.append(img);
    } else {
      arco.classList.add("peca-duvida");
      arco.innerHTML = laco;
    }
    const nome = document.createElement("span");
    nome.className = "peca-nome";
    nome.textContent = peca.nome;
    label.append(input, arco, nome);
    $("pecas-lista").append(label);
  });
  const caixas = [...document.querySelectorAll('input[name="peca"]')];

  const respondidas = DM.duvidas.filter((d) => d.resposta.trim());
  const abertas = DM.duvidas.filter((d) => !d.resposta.trim()).map((d) => d.assunto);
  if (abertas.length) {
    respondidas.push({ pergunta: `E ${new Intl.ListFormat("pt-BR").format(abertas)}?`, resposta: DM.semResposta });
  }
  respondidas.forEach(({ pergunta, resposta }) => {
    const item = document.createElement("details");
    item.name = "duvida";
    const titulo = document.createElement("summary");
    const texto = document.createElement("p");
    titulo.textContent = pergunta;
    texto.textContent = resposta;
    item.append(titulo, texto);
    $("duvidas-lista").append(item);
  });

  /* ---------- Etiqueta ---------- */
  const textoIdade = (valor) => {
    const n = parseInt(valor, 10);
    if (!(n >= 1 && n <= 120)) return "";
    return n === 1 ? "1 aninho" : n < 10 ? `${n} aninhos` : `${n} anos`;
  };

  const etiquetaNome = $("etiqueta-nome");
  function ajustarNome() {
    // Diminui a letra até o nome caber na etiqueta, sem cortar.
    etiquetaNome.style.fontSize = "";
    let px = parseFloat(getComputedStyle(etiquetaNome).fontSize);
    while (px > 18 && (etiquetaNome.scrollWidth > etiquetaNome.clientWidth || etiquetaNome.offsetHeight > px * 2.1)) {
      px -= 2;
      etiquetaNome.style.fontSize = px + "px";
    }
  }
  let escrita = 0;
  function atualizarEtiqueta() {
    clearInterval(escrita);
    const tocou = pedido.nome || pedido.idade;
    const nome = pedido.nome.trim();
    $("final-titulo").textContent = nome && !soLoja() ? `Vamos preparar a festa de ${nome}?` : "Vamos preparar a sua festa?";
    etiquetaNome.textContent = pedido.nome.trim() || (tocou ? "Seu nome" : "Nikolas");
    $("etiqueta-idade").textContent = textoIdade(pedido.idade) || (tocou ? "" : "1 aninho");
    ajustarNome();
  }

  // Pêndulo: cada letra digitada dá um empurrãozinho na etiqueta.
  const pendurado = $("pendurado");
  let angulo = 0, velocidade = 0, quadro = 0, antes = 0;
  function balancar(agora) {
    const dt = Math.min((agora - antes) / 1000, 0.032);
    antes = agora;
    velocidade += (-60 * angulo - 2.6 * velocidade) * dt;
    angulo += velocidade * dt;
    if (Math.abs(angulo) < 0.05 && Math.abs(velocidade) < 0.4) {
      angulo = velocidade = quadro = 0;
      pendurado.style.transform = "";
      return;
    }
    pendurado.style.transform = `rotate(${angulo.toFixed(3)}deg)`;
    quadro = requestAnimationFrame(balancar);
  }
  function empurrar(forca) {
    if (semMovimento.matches) return;
    velocidade = Math.max(-70, Math.min(70, velocidade + (velocidade < 0 ? -forca : forca)));
    if (!quadro) {
      antes = performance.now();
      quadro = requestAnimationFrame(balancar);
    }
  }

  // Na chegada, o nome de exemplo se escreve na etiqueta. Para assim que a pessoa digita o dela.
  function escreverExemplo() {
    if (semMovimento.matches || pedido.nome || pedido.idade) return;
    const nome = etiquetaNome.textContent, idade = $("etiqueta-idade").textContent;
    let letras = 0;
    etiquetaNome.textContent = "\u00a0";
    $("etiqueta-idade").textContent = "";
    setTimeout(() => {
      if (pedido.nome || pedido.idade) return;
      escrita = setInterval(() => {
        etiquetaNome.textContent = nome.slice(0, ++letras);
        empurrar(12);
        if (letras < nome.length) return;
        clearInterval(escrita);
        $("etiqueta-idade").textContent = idade;
      }, 120);
    }, 700);
  }

  /* ---------- Mensagem ---------- */
  const limpar = (texto) => texto.trim().replace(/\s+/g, " ");
  const dataBR = (iso) => iso.split("-").reverse().join("/");
  const hojeISO = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  };
  const escolhidas = () => caixas.filter((c) => c.checked).map((c) => DM.pecas[c.value]);

  // Quem só quer balões para loja vê campos de loja, sem idade.
  const soLoja = () => escolhidas().length > 0 && escolhidas().every((p) => p.loja);
  const textosFesta = new Map();
  document.querySelectorAll("[data-loja]").forEach((el) => textosFesta.set(el, el.textContent));
  document.querySelectorAll("[data-exemplo-loja]").forEach((el) => textosFesta.set(el, el.placeholder));
  function adaptarCampos() {
    const loja = soLoja();
    textosFesta.forEach((festa, el) => {
      if (el.dataset.loja) el.textContent = loja ? el.dataset.loja : festa;
      else el.placeholder = loja ? el.dataset.exemploLoja : festa;
    });
    $("campo-idade").hidden = loja;
    $("campo-nome").classList.toggle("campo-largo", loja);
    atualizarEtiqueta();
  }

  function montarMensagem() {
    const loja = soLoja();
    const pecas = escolhidas().map((p) => p.mensagem || p.nome.toLowerCase());
    const pessoa = [limpar(pedido.nome), textoIdade(pedido.idade).replace(/aninho/, "ano")].filter(Boolean).join(", ");
    return [
      "Oi! Vim pelo site e quero um orçamento.",
      pecas.length && `Peças: ${pecas.join(", ")}`,
      limpar(pedido.tema) && `Tema: ${limpar(pedido.tema)}`,
      loja ? limpar(pedido.nome) && `Loja: ${limpar(pedido.nome)}` : pessoa && `Para: ${pessoa}`,
      pedido.data && `${loja ? "Data" : "Data da festa"}: ${dataBR(pedido.data)}`,
      limpar(pedido.quantidade) && `Quantidade: ${limpar(pedido.quantidade)}`,
      limpar(pedido.detalhes) && `Detalhes: ${limpar(pedido.detalhes)}`
    ].filter(Boolean).join("\n");
  }
  const linkWhatsApp = () => `https://wa.me/${DM.whatsapp}?text=${encodeURIComponent(montarMensagem())}`;

  /* ---------- Barra fixa do celular ---------- */
  const visiveis = new Set();
  let vigiando = false;
  function atualizarBarra() {
    if (!vigiando) return;
    const barra = $("barra");
    const pronto = escolhidas().length > 0;
    // Some onde já há um botão na tela. No montador, só aparece depois da primeira peça.
    barra.hidden = [...visiveis].some((el) => el.id !== "pedido" || !pronto);
    barra.textContent = pronto ? "Enviar pedido pelo WhatsApp" : "Montar meu pedido";
    if (pronto) barra.setAttribute("role", "button");
    else barra.removeAttribute("role");
  }

  /* ---------- Pedido guardado só neste aparelho ---------- */
  const CHAVE = "dm-pedido";
  const PRAZO = 7 * 24 * 60 * 60 * 1000;
  let apagado = null;
  const retrato = () => ({ campos: { ...pedido }, pecas: escolhidas().map((p) => p.nome) });
  const vazio = (r) => !r.pecas.length && !Object.values(r.campos).some((v) => v.trim());
  function atualizarLimpar() {
    $("limpar").hidden = !apagado && vazio(retrato());
    $("limpar").textContent = apagado ? "Desfazer" : "Limpar pedido";
  }
  function salvar() {
    const r = retrato();
    try {
      if (vazio(r)) localStorage.removeItem(CHAVE);
      else localStorage.setItem(CHAVE, JSON.stringify({ ...r, quando: Date.now() }));
    } catch {} // navegação privada ou armazenamento bloqueado: o site segue sem guardar
    apagado = null;
    atualizarLimpar();
  }
  function recuperar() {
    try {
      const r = JSON.parse(localStorage.getItem(CHAVE));
      if (r && Date.now() - r.quando < PRAZO) return r;
      localStorage.removeItem(CHAVE);
    } catch {}
    return null;
  }
  function aplicar(r) {
    Object.keys(pedido).forEach((k) => (pedido[k] = typeof r.campos?.[k] === "string" ? r.campos[k] : ""));
    campos.forEach((c) => (c.value = pedido[c.dataset.campo]));
    caixas.forEach((c) => (c.checked = !!r.pecas?.includes(DM.pecas[c.value].nome)));
    mostrarErro("pecas", "");
    mostrarErro("data", "");
    adaptarCampos();
    atualizarMensagem();
  }

  function atualizarMensagem() {
    $("mensagem").textContent = montarMensagem();
    // Com uma peça escolhida, o recado já pode ir: o laço dá um aperto.
    $("recado").classList.toggle("pronto", escolhidas().length > 0);
    document.querySelectorAll("[data-whatsapp]").forEach((a) => (a.href = linkWhatsApp()));
    atualizarBarra();
  }

  /* ---------- Eventos ---------- */
  campos.forEach((campo) =>
    campo.addEventListener("input", () => {
      const chave = campo.dataset.campo;
      pedido[chave] = campo.value;
      // Nome e idade existem na abertura e no pedido: um preenche o outro.
      campos.forEach((outro) => {
        if (outro !== campo && outro.dataset.campo === chave) outro.value = campo.value;
      });
      if (chave === "nome" || chave === "idade") {
        atualizarEtiqueta();
        empurrar(26);
      }
      if (chave === "data") mostrarErro("data", "");
      atualizarMensagem();
      salvar();
    })
  );

  caixas.forEach((caixa) =>
    caixa.addEventListener("change", () => {
      if (caixa.checked) {
        const indeciso = !!DM.pecas[caixa.value].indeciso;
        caixas.forEach((c) => {
          if (c !== caixa && !!DM.pecas[c.value].indeciso !== indeciso) c.checked = false;
        });
      }
      mostrarErro("pecas", "");
      adaptarCampos();
      atualizarMensagem();
      salvar();
    })
  );

  function mostrarErro(qual, texto) {
    $("erro-" + qual).textContent = texto;
    if (qual === "data") $("data").toggleAttribute("aria-invalid", !!texto);
  }

  /* "Quero uma assim": marca a peça no montador e leva até ele. */
  const rolar = (alvo) => alvo.scrollIntoView({ behavior: semMovimento.matches ? "auto" : "smooth" });
  function pedir(peca) {
    const caixa = caixas.find((c) => DM.pecas[c.value].nome === peca);
    if (caixa && !caixa.checked) caixa.click();
    rolar($("form-pedido"));
    (caixa || caixas[0]).focus({ preventScroll: true });
  }
  document.querySelectorAll("[data-peca]").forEach((botao) => botao.addEventListener("click", () => pedir(botao.dataset.peca)));

  /* ---------- Fotos ampliadas ---------- */
  const visor = $("visor");
  if (visor.showModal) {
    const moldura = $("visor-foto");
    const grande = $("visor-img");
    const setas = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
    let pecaAberta = "";

    function afastar() {
      moldura.classList.remove("perto");
      moldura.style.height = "";
      $("visor-zoom").textContent = "Aproximar";
    }
    // Aproxima no ponto tocado; arrastando o dedo, a pessoa percorre a foto.
    function alternarZoom(e) {
      if (moldura.classList.contains("perto")) return afastar();
      const r = grande.getBoundingClientRect();
      const noPonto = e?.target === grande;
      const x = noPonto ? (e.clientX - r.left) / r.width : 0.5;
      const y = noPonto ? (e.clientY - r.top) / r.height : 0.5;
      moldura.style.height = moldura.offsetHeight + "px";
      moldura.classList.add("perto");
      moldura.scrollLeft = grande.offsetWidth * x - moldura.clientWidth / 2;
      moldura.scrollTop = grande.offsetHeight * y - moldura.clientHeight / 2;
      $("visor-zoom").textContent = "Afastar";
    }

    document.querySelectorAll(".item-arco, .festas figure, .foto-loja").forEach((quadro) => {
      const foto = quadro.querySelector("img");
      const item = quadro.closest(".item");
      const festa = quadro.closest(".festas");
      const titulo = item ? item.querySelector("h3").textContent : festa ? quadro.querySelector("figcaption").textContent : "Balões para loja";
      const peca = item ? item.querySelector("[data-peca]").dataset.peca : festa ? "Decoração da festa" : "Balões para loja";
      const acao = item ? "Quero uma assim" : festa ? "Orçar minha decoração" : "Orçar para minha loja";
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "ampliar";
      botao.setAttribute("aria-label", "Ampliar foto: " + (item || festa ? titulo : foto.alt));
      botao.innerHTML = setas;
      botao.addEventListener("click", () => {
        grande.src = foto.currentSrc || foto.src;
        grande.alt = foto.alt;
        $("visor-titulo").textContent = titulo;
        $("visor-pedir").textContent = acao;
        pecaAberta = peca;
        visor.showModal();
      });
      quadro.append(botao);
    });

    grande.addEventListener("click", alternarZoom);
    $("visor-zoom").addEventListener("click", alternarZoom);
    $("visor-pedir").addEventListener("click", () => {
      visor.close();
      pedir(pecaAberta);
    });
    visor.addEventListener("click", (e) => e.target === visor && visor.close()); // toque fora fecha
    visor.addEventListener("close", afastar);
  }

  /* Arcos sobem ao entrar na tela. Sem JavaScript, já aparecem no lugar. */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e], observador) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("entrou");
      observador.disconnect();
    }, { threshold: 0.2 }).observe($("vitrine-lista"));

    const guarda = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => visiveis[e.isIntersecting ? "add" : "delete"](e.target));
      vigiando = true;
      atualizarBarra();
    });
    document.querySelectorAll(".abertura, .pedido, .final, .rodape, #form-pedido [type=submit]").forEach((el) => guarda.observe(el));
  }

  $("barra").addEventListener("click", (e) => {
    if (!escolhidas().length) return; // sem peça, o link só leva ao montador
    e.preventDefault();
    $("form-pedido").requestSubmit();
  });

  $("limpar").addEventListener("click", () => {
    if (apagado) {
      aplicar(apagado);
      salvar();
      $("aviso-limpar").textContent = "Pedido de volta.";
      return;
    }
    const antes = retrato();
    aplicar({ campos: {}, pecas: [] });
    salvar();
    apagado = antes;
    atualizarLimpar();
    $("depois").hidden = true;
    $("aviso-limpar").textContent = "Pedido apagado.";
  });

  $("form-abertura").addEventListener("submit", (e) => {
    e.preventDefault();
    $("pedido").scrollIntoView({ behavior: semMovimento.matches ? "auto" : "smooth" });
    caixas[0].focus({ preventScroll: true });
  });

  // Enter (ou "Ir" no teclado do celular) passa ao próximo campo, para o pedido não sair pela metade.
  $("form-pedido").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || e.target.tagName !== "INPUT") return;
    e.preventDefault();
    if (e.target.type === "checkbox") return e.target.click();
    const visiveis = [...$("form-pedido").querySelectorAll("[data-campo]")].filter((c) => c.offsetParent);
    visiveis[visiveis.indexOf(e.target) + 1]?.focus();
  });

  $("form-pedido").addEventListener("submit", (e) => {
    e.preventDefault();
    const semPeca = !escolhidas().length;
    const dataPassada = pedido.data && pedido.data < hojeISO();
    mostrarErro("pecas", semPeca ? "Escolha pelo menos uma peça. Se tiver dúvida, marque “Ainda não sei”." : "");
    mostrarErro("data", dataPassada ? "Essa data já passou. Confira o dia e o ano." : "");
    if (semPeca || dataPassada) {
      const alvo = semPeca ? caixas[0] : $("data");
      alvo.focus({ preventScroll: true });
      alvo.closest("label").scrollIntoView({ block: "center", behavior: semMovimento.matches ? "auto" : "smooth" });
      return;
    }
    $("depois").hidden = false;
    window.open(linkWhatsApp(), "_blank", "noopener");
    // Enviado pela barra: mostra o recado, onde está a saída caso o WhatsApp não abra.
    if (!e.submitter) $("recado").scrollIntoView({ block: "center", behavior: semMovimento.matches ? "auto" : "smooth" });
  });

  $("copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(montarMensagem());
      $("copiado").textContent = "Recado copiado.";
    } catch {
      getSelection().selectAllChildren($("mensagem"));
      $("copiado").textContent = "Não consegui copiar. O recado está selecionado: copie manualmente.";
    }
  });

  /* ---------- Início ---------- */
  $("data").min = hojeISO();
  campos.forEach((c) => { if (c.value) pedido[c.dataset.campo] = c.value; });
  const salvo = recuperar();
  if (salvo) aplicar(salvo);
  else {
    adaptarCampos();
    atualizarMensagem();
  }
  atualizarLimpar();
  document.fonts?.ready.then(ajustarNome);
  addEventListener("resize", ajustarNome);
  escreverExemplo();
  setTimeout(() => empurrar(34), 750);
})();
