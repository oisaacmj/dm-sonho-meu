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

  function atualizarMensagem() {
    $("mensagem").textContent = montarMensagem();
    // Com uma peça escolhida, o recado já pode ir: o laço dá um aperto.
    $("recado").classList.toggle("pronto", escolhidas().length > 0);
    document.querySelectorAll("[data-whatsapp]").forEach((a) => (a.href = linkWhatsApp()));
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
    })
  );

  function mostrarErro(qual, texto) {
    $("erro-" + qual).textContent = texto;
    if (qual === "data") $("data").toggleAttribute("aria-invalid", !!texto);
  }

  /* "Quero uma assim": marca a peça no montador e leva até ele. */
  const rolar = (alvo) => alvo.scrollIntoView({ behavior: semMovimento.matches ? "auto" : "smooth" });
  document.querySelectorAll("[data-peca]").forEach((botao) =>
    botao.addEventListener("click", () => {
      const caixa = caixas.find((c) => DM.pecas[c.value].nome === botao.dataset.peca);
      if (caixa && !caixa.checked) caixa.click();
      rolar($("form-pedido"));
      (caixa || caixas[0]).focus({ preventScroll: true });
    })
  );

  /* Arcos sobem ao entrar na tela. Sem JavaScript, já aparecem no lugar. */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e], observador) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("entrou");
      observador.disconnect();
    }, { threshold: 0.2 }).observe($("vitrine-lista"));

    /* Barra do celular: some onde já existe um botão de pedido na tela. */
    const visiveis = new Set();
    const guarda = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => visiveis[e.isIntersecting ? "add" : "delete"](e.target));
      $("barra").hidden = visiveis.size > 0;
    });
    document.querySelectorAll(".abertura, .pedido, .final, .rodape").forEach((el) => guarda.observe(el));
  }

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
  adaptarCampos();
  atualizarMensagem();
  document.fonts?.ready.then(ajustarNome);
  addEventListener("resize", ajustarNome);
  escreverExemplo();
  setTimeout(() => empurrar(34), 750);
})();
