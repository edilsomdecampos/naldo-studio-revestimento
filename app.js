(() => {
  const S = window.SITE || {};
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const forcarMudo = (el) => {
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;
    el.setAttribute("muted", "");
    el.addEventListener("volumechange", () => {
      if (!el.muted || el.volume !== 0) {
        el.muted = true;
        el.volume = 0;
      }
    });
  };

  /* ── 1. Hero cinematográfico controlado pelo progresso do scroll ──────── */
  const cine = document.querySelector(".cine");
  const video = document.getElementById("hero-video");
  const midiaWrap = document.querySelector(".cine-midia");
  const barra = document.getElementById("cine-barra");
  const faseEl = document.getElementById("cine-fase");

  if (cine && video) {
    const momentos = [...cine.querySelectorAll(".momento")];
    const cfgVideo = S.video || {};
    const suavizacao = cfgVideo.suavizacao || 8.5;

    let duracao = 0;
    let tempoMaximo = 0;
    let progressoAlvo = 0;
    let progressoAtual = 0;
    let ultimoTs = performance.now();
    let buscando = false;
    let tempoPendente = null;
    let timerSeguranca = 0;
    let ladoAtual = "";
    let faseAtual = "";

    forcarMudo(video);
    video.pause();

    const calcularLimites = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      duracao = video.duration;
      const porMargem = Math.max(0.5, duracao - (cfgVideo.margemFinalSegundos || 1.55));
      const porProporcao = duracao * (cfgVideo.proporcaoMaximaDuracao || 0.815);
      tempoMaximo = Math.min(porMargem, porProporcao);
      if (tempoMaximo < 1) tempoMaximo = duracao;
      if (video.currentTime === 0 && !reduzir) {
        try {
          video.currentTime = 0.01;
        } catch (_) {
          // Alguns navegadores aguardam canplay antes do primeiro seek
        }
      }
    };

    if (video.readyState >= 1) calcularLimites();
    video.addEventListener("loadedmetadata", calcularLimites);
    video.addEventListener("durationchange", calcularLimites);

    const aplicarSeek = (tempo) => {
      if (!tempoMaximo || video.readyState < 1) return;
      const seguro = Math.max(0.001, Math.min(tempoMaximo, tempo));
      if (Math.abs(video.currentTime - seguro) < 0.016) return;

      if (buscando || video.seeking) {
        tempoPendente = seguro;
        return;
      }

      buscando = true;
      tempoPendente = null;
      clearTimeout(timerSeguranca);
      timerSeguranca = setTimeout(() => {
        buscando = false;
      }, 240);

      try {
        video.currentTime = seguro;
      } catch (_) {
        buscando = false;
      }
    };

    video.addEventListener("seeked", () => {
      clearTimeout(timerSeguranca);
      buscando = false;
      if (tempoPendente !== null) {
        const proximo = tempoPendente;
        tempoPendente = null;
        aplicarSeek(proximo);
      }
    });

    const lerProgressoScroll = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - window.innerHeight;
      if (curso <= 0) return 0;
      return Math.min(1, Math.max(0, -r.top / curso));
    };

    const atualizarMomentos = (p) => {
      let lado = "esquerda";
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || "0");
        const ate = parseFloat(m.dataset.ate || "1");
        const ativo = p >= de && (p < ate || (ate >= 1 && p >= 1));
        m.classList.toggle("ativo", ativo);
        if (ativo) lado = m.dataset.lado || lado;
      }
      if (lado !== ladoAtual) {
        cine.dataset.lado = lado;
        ladoAtual = lado;
      }

      if (barra) {
        barra.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (faseEl) {
        let textoFase = "01 · Obra crua";
        if (p >= 0.78) textoFase = "04 · Obra revestida";
        else if (p >= 0.52) textoFase = "03 · Giro da transformação";
        else if (p >= 0.24) textoFase = "02 · Leitura e passagem";
        if (textoFase !== faseAtual) {
          faseEl.textContent = textoFase;
          faseAtual = textoFase;
        }
      }
    };

    const animarHero = (agora) => {
      const dt = Math.min(0.05, Math.max(0.001, (agora - ultimoTs) / 1000));
      ultimoTs = agora;

      progressoAlvo = lerProgressoScroll();
      const fator = 1 - Math.exp(-suavizacao * dt);
      const delta = progressoAlvo - progressoAtual;

      if (Math.abs(delta) < 0.0003) {
        progressoAtual = progressoAlvo;
      } else {
        progressoAtual += delta * fator;
      }

      const tempoDesejado = progressoAtual * tempoMaximo;
      if (!video.paused) video.pause();
      if (!video.muted || video.volume !== 0) {
        video.muted = true;
        video.volume = 0;
      }
      aplicarSeek(tempoDesejado);

      // Respiração sutil da câmera durante a entrada e o giro (GPU composited)
      if (midiaWrap) {
        const curvaCamera = Math.sin(progressoAtual * Math.PI);
        const escala = 1 + curvaCamera * 0.032;
        midiaWrap.style.transform = `scale(${escala.toFixed(4)})`;
      }

      atualizarMomentos(progressoAtual);
      requestAnimationFrame(animarHero);
    };

    if (reduzir) {
      atualizarMomentos(0);
    } else {
      atualizarMomentos(lerProgressoScroll());
      requestAnimationFrame(animarHero);
    }
  }

  /* ── 2. Cabeçalho, menu mobile e botão flutuante de WhatsApp ──────────── */
  const topo = document.querySelector(".topo");
  const whatsFlutuante = document.querySelector(".whats");
  const secaoOrcamento = document.getElementById("orcamento");
  let orcamentoNaTela = false;

  const aoRolar = () => {
    const limiteTopo = cine ? Math.max(60, cine.offsetHeight - window.innerHeight * 0.85) : 40;
    if (topo) {
      const abriuMenu = menu && menu.classList.contains("aberto");
      topo.classList.toggle("rolou", window.scrollY > limiteTopo || abriuMenu);
    }
    if (whatsFlutuante) {
      whatsFlutuante.classList.toggle(
        "visivel",
        window.scrollY > window.innerHeight * 0.7 && !orcamentoNaTela
      );
    }
  };

  const menu = document.querySelector(".menu");
  const menuBotao = document.querySelector(".menu-botao");

  if (menu && menuBotao) {
    const fecharMenu = () => {
      menu.classList.remove("aberto");
      menuBotao.setAttribute("aria-expanded", "false");
      menuBotao.textContent = "Menu";
      aoRolar();
    };

    menuBotao.addEventListener("click", () => {
      const abrir = !menu.classList.contains("aberto");
      menu.classList.toggle("aberto", abrir);
      menuBotao.setAttribute("aria-expanded", String(abrir));
      menuBotao.textContent = abrir ? "Fechar" : "Menu";
      aoRolar();
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", fecharMenu);
    });

    window.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") fecharMenu();
    });
  }

  if (secaoOrcamento && "IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        orcamentoNaTela = entry.isIntersecting;
        aoRolar();
      },
      { threshold: 0.15 }
    ).observe(secaoOrcamento);
  }

  window.addEventListener("scroll", aoRolar, { passive: true });
  window.addEventListener("resize", aoRolar, { passive: true });
  aoRolar();

  /* ── 3. Revelação discreta das seções ─────────────────────────────────── */
  const alvosRevelar = document.querySelectorAll("[data-revelar]");
  if (reduzir || !("IntersectionObserver" in window)) {
    alvosRevelar.forEach((el) => el.classList.add("visto"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visto");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    alvosRevelar.forEach((el) => io.observe(el));
  }

  /* ── 4. Comparador interativo · Antes e precisão ──────────────────────── */
  const palcoComp = document.getElementById("comparador-palco");
  const vidAntes = document.getElementById("comp-antes");
  const vidDepois = document.getElementById("comp-depois");
  const alcaComp = document.getElementById("comparador-alca");
  const etqAntes = document.getElementById("comp-etq-antes");
  const etqDepois = document.getElementById("comp-etq-depois");
  const abasComp = [...document.querySelectorAll(".comparador-aba")];

  if (palcoComp && vidAntes && vidDepois && alcaComp) {
    const cenas = (S.comparador && S.comparador.cenas) || [];
    let cenaAtual = cenas[0] || {
      id: "piscina",
      antesTempo: 0.25,
      depoisTempo: 7.72,
      legendaAntes: "Estrutura crua",
      legendaDepois: "Revestida e acabada",
    };
    let posAtual = 50;

    forcarMudo(vidAntes);
    forcarMudo(vidDepois);

    const estacionarVideo = (el, tempo) => {
      const definir = () => {
        el.muted = true;
        el.volume = 0;
        el.pause();
        const limite = Number.isFinite(el.duration) && el.duration > 0
          ? Math.min(tempo, Math.max(0.1, el.duration - 0.1))
          : tempo;
        try {
          el.currentTime = limite;
        } catch (_) {
          // Aguarda próximo evento de mídia
        }
      };

      if (el.readyState >= 1) definir();
      el.addEventListener("loadedmetadata", definir, { once: true });
      el.addEventListener("loadeddata", definir, { once: true });
      el.addEventListener(
        "canplay",
        () => {
          if (Math.abs(el.currentTime - tempo) > 0.25) definir();
        },
        { once: true }
      );
    };

    const aplicarCena = (cena) => {
      cenaAtual = cena;
      estacionarVideo(vidAntes, cena.antesTempo);
      estacionarVideo(vidDepois, cena.depoisTempo);
      if (etqAntes) etqAntes.textContent = `Antes · ${cena.legendaAntes}`;
      if (etqDepois) etqDepois.textContent = `Precisão · ${cena.legendaDepois}`;

      abasComp.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.cena === cena.id));
      });
    };

    const definirPosicao = (percentual) => {
      posAtual = Math.min(96, Math.max(4, percentual));
      palcoComp.style.setProperty("--pos", `${posAtual.toFixed(2)}%`);
      alcaComp.setAttribute("aria-valuenow", String(Math.round(posAtual)));
    };

    const atualizarPorClienteX = (clientX) => {
      const rect = palcoComp.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      definirPosicao(pct);
    };

    let arrastando = false;

    palcoComp.addEventListener("pointerdown", (ev) => {
      arrastando = true;
      palcoComp.setPointerCapture(ev.pointerId);
      atualizarPorClienteX(ev.clientX);
    });

    palcoComp.addEventListener("pointermove", (ev) => {
      if (!arrastando) return;
      atualizarPorClienteX(ev.clientX);
    });

    const encerrarArraste = () => {
      arrastando = false;
    };

    palcoComp.addEventListener("pointerup", encerrarArraste);
    palcoComp.addEventListener("pointercancel", encerrarArraste);

    alcaComp.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        definirPosicao(posAtual - 5);
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        definirPosicao(posAtual + 5);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        definirPosicao(4);
      } else if (ev.key === "End") {
        ev.preventDefault();
        definirPosicao(96);
      }
    });

    abasComp.forEach((btn) => {
      btn.addEventListener("click", () => {
        const encontrada = cenas.find((c) => c.id === btn.dataset.cena);
        if (encontrada) aplicarCena(encontrada);
      });
    });

    definirPosicao(50);
    aplicarCena(cenaAtual);
  }

  /* ── 5. Orçamento Guiado em 5 passos ──────────────────────────────────── */
  const wizard = document.getElementById("wizard-orcamento");
  if (wizard) {
    const estado = {
      passo: 1,
      ambiente: "",
      outroEspaco: "",
      servico: "",
      fase: "",
      nome: "",
      whatsapp: "",
      cidade: "",
      observacoes: "",
    };

    const totalPassos = 5;
    const paineis = [...wizard.querySelectorAll(".wizard-passo")];
    const botoesLateral = [...document.querySelectorAll("[data-ir-passo]")];
    const contador = document.getElementById("wizard-contador");
    const barraProgresso = document.getElementById("wizard-progresso");
    const btnVoltar = document.getElementById("btn-voltar");
    const btnAvancar = document.getElementById("btn-avancar");
    const btnCopiar = document.getElementById("btn-copiar-briefing");
    const btnEnviarWhats = document.getElementById("btn-enviar-whatsapp");
    const statusEl = document.getElementById("wizard-status");
    const outroWrap = document.getElementById("outro-espaco-wrap");
    const inputOutro = document.getElementById("input-outro-espaco");
    const inputNome = document.getElementById("orc-nome");
    const inputWhats = document.getElementById("orc-whatsapp");
    const inputCidade = document.getElementById("orc-cidade");
    const inputObs = document.getElementById("orc-obs");

    const formatarTelefone = (valor) => {
      const d = valor.replace(/\D/g, "").slice(0, 11);
      if (d.length <= 2) return d;
      if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    };

    if (inputWhats) {
      inputWhats.addEventListener("input", () => {
        inputWhats.value = formatarTelefone(inputWhats.value);
      });
    }

    const ambienteFormatado = () => {
      if (estado.ambiente === "Outro espaço" && estado.outroEspaco.trim()) {
        return `Outro espaço (${estado.outroEspaco.trim()})`;
      }
      return estado.ambiente;
    };

    const montarMensagemWhatsApp = () => {
      const linhas = [
        "Olá, Naldo Studio de Revestimento.",
        "Segue o briefing organizado pelo site para orçamento:",
        "",
        `Ambiente: ${ambienteFormatado()}`,
        `Principal serviço: ${estado.servico}`,
        `Fase da obra: ${estado.fase}`,
        `Nome: ${estado.nome.trim()}`,
        `WhatsApp: ${estado.whatsapp.trim()}`,
        `Cidade: ${estado.cidade.trim()}`,
      ];
      if (estado.observacoes.trim()) {
        linhas.push(`Observações: ${estado.observacoes.trim()}`);
      }
      return linhas.join("\n");
    };

    const maiorPassoLiberado = () => {
      if (!estado.ambiente) return 1;
      if (!estado.servico) return 2;
      if (!estado.fase) return 3;
      if (!validarDados(false)) return 4;
      return 5;
    };

    const limparStatus = () => {
      if (!statusEl) return;
      statusEl.textContent = "";
      statusEl.className = "wizard-status";
    };

    const avisarStatus = (msg, ok = false) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = ok ? "wizard-status ok" : "wizard-status";
    };

    const marcarErroCampo = (input, mensagem) => {
      if (!input) return;
      const campo = input.closest(".campo");
      const erroEl = campo && campo.querySelector(".campo-erro");
      if (campo) campo.classList.toggle("erro", Boolean(mensagem));
      input.setAttribute("aria-invalid", String(Boolean(mensagem)));
      if (erroEl) erroEl.textContent = mensagem || "";
    };

    const validarDados = (mostrarErros) => {
      estado.nome = inputNome ? inputNome.value : "";
      estado.whatsapp = inputWhats ? inputWhats.value : "";
      estado.cidade = inputCidade ? inputCidade.value : "";
      estado.observacoes = inputObs ? inputObs.value : "";

      const nomeOk = estado.nome.trim().length >= 2;
      const digitosWhats = estado.whatsapp.replace(/\D/g, "");
      const whatsOk = digitosWhats.length >= 10;
      const cidadeOk = estado.cidade.trim().length >= 2;

      if (mostrarErros) {
        marcarErroCampo(inputNome, nomeOk ? "" : "Informe seu nome.");
        marcarErroCampo(inputWhats, whatsOk ? "" : "Informe um WhatsApp com DDD.");
        marcarErroCampo(inputCidade, cidadeOk ? "" : "Informe a cidade da obra.");
      }

      return nomeOk && whatsOk && cidadeOk;
    };

    const atualizarResumoLateral = () => {
      const valores = {
        1: ambienteFormatado(),
        2: estado.servico,
        3: estado.fase,
        4: estado.nome.trim() ? `${estado.nome.trim()} · ${estado.cidade.trim() || ""}`.replace(/\s·\s$/, "") : "",
        5: estado.passo === 5 ? "Pronto para envio" : "",
      };
      const liberado = maiorPassoLiberado();

      botoesLateral.forEach((btn) => {
        const p = Number(btn.dataset.irPasso);
        const resumo = btn.querySelector(".etapa-resumo-curto");
        if (resumo) resumo.textContent = valores[p] || "";

        let st = "pendente";
        if (p === estado.passo) st = "ativo";
        else if (p < estado.passo || (p <= liberado && valores[p])) st = "feito";

        btn.dataset.estado = st;
        btn.disabled = p > liberado;
        btn.setAttribute("aria-current", p === estado.passo ? "step" : "false");
      });
    };

    const preencherResumoFinal = () => {
      const mapa = {
        "res-ambiente": ambienteFormatado(),
        "res-servico": estado.servico,
        "res-fase": estado.fase,
        "res-nome": estado.nome.trim(),
        "res-whatsapp": estado.whatsapp.trim(),
        "res-cidade": estado.cidade.trim(),
      };
      Object.entries(mapa).forEach(([id, valor]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = valor || "—";
      });

      const dtObs = document.getElementById("res-obs-dt");
      const ddObs = document.getElementById("res-obs");
      const temObs = Boolean(estado.observacoes.trim());
      if (dtObs) dtObs.hidden = !temObs;
      if (ddObs) {
        ddObs.hidden = !temObs;
        ddObs.textContent = estado.observacoes.trim();
      }

      if (btnEnviarWhats) {
        const numero = String((S.whatsapp && S.whatsapp.numero) || "5515988007483").replace(/\D/g, "");
        btnEnviarWhats.href = `https://wa.me/${numero}?text=${encodeURIComponent(montarMensagemWhatsApp())}`;
        btnEnviarWhats.target = "_blank";
        btnEnviarWhats.rel = "noopener noreferrer";
      }
    };

    const renderizarPasso = () => {
      limparStatus();
      paineis.forEach((painel) => {
        const p = Number(painel.dataset.passo);
        painel.classList.toggle("ativo", p === estado.passo);
      });

      if (contador) contador.textContent = `Passo ${estado.passo} de ${totalPassos}`;
      if (barraProgresso) {
        barraProgresso.style.transform = `scaleX(${(estado.passo / totalPassos).toFixed(3)})`;
      }

      if (btnVoltar) btnVoltar.hidden = estado.passo === 1;
      if (btnAvancar) {
        btnAvancar.hidden = estado.passo === totalPassos;
        btnAvancar.textContent = estado.passo === 4 ? "Revisar briefing" : "Continuar";
      }
      if (btnCopiar) btnCopiar.hidden = estado.passo !== totalPassos;
      if (btnEnviarWhats) btnEnviarWhats.hidden = estado.passo !== totalPassos;

      if (estado.passo === totalPassos) {
        preencherResumoFinal();
      }

      atualizarResumoLateral();
    };

    const validarPassoAtual = () => {
      if (estado.passo === 1) {
        if (!estado.ambiente) {
          avisarStatus("Selecione o ambiente da sua obra para continuar.");
          return false;
        }
        estado.outroEspaco = inputOutro ? inputOutro.value : "";
        return true;
      }
      if (estado.passo === 2) {
        if (!estado.servico) {
          avisarStatus("Selecione o principal serviço desejado.");
          return false;
        }
        return true;
      }
      if (estado.passo === 3) {
        if (!estado.fase) {
          avisarStatus("Selecione a fase atual da obra.");
          return false;
        }
        return true;
      }
      if (estado.passo === 4) {
        if (!validarDados(true)) {
          avisarStatus("Preencha os campos obrigatórios para montar o briefing.");
          return false;
        }
        return true;
      }
      return true;
    };

    // Botões de escolha dos passos 1, 2 e 3
    wizard.querySelectorAll(".opcao-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const campo = btn.dataset.campo;
        const valor = btn.dataset.valor;
        if (!campo || !valor) return;

        estado[campo] = valor;
        wizard.querySelectorAll(`.opcao-btn[data-campo="${campo}"]`).forEach((b) => {
          b.setAttribute("aria-checked", String(b === btn));
        });

        if (campo === "ambiente" && outroWrap) {
          const ehOutro = valor === "Outro espaço";
          outroWrap.hidden = !ehOutro;
          if (ehOutro && inputOutro) {
            inputOutro.focus();
            atualizarResumoLateral();
            limparStatus();
            return;
          }
        }

        atualizarResumoLateral();
        limparStatus();

        // Avanço suave ao selecionar opção direta nos passos 1 a 3
        const passoDaOpcao = Number(btn.closest(".wizard-passo").dataset.passo);
        if (passoDaOpcao === estado.passo && passoDaOpcao < 4) {
          setTimeout(() => {
            if (estado.passo === passoDaOpcao) {
              estado.passo += 1;
              renderizarPasso();
            }
          }, 220);
        }
      });
    });

    if (inputOutro) {
      inputOutro.addEventListener("input", () => {
        estado.outroEspaco = inputOutro.value;
        atualizarResumoLateral();
      });
    }

    [inputNome, inputWhats, inputCidade, inputObs].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => {
        marcarErroCampo(el, "");
        limparStatus();
      });
      if (el.tagName === "INPUT") {
        el.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" && estado.passo === 4) {
            ev.preventDefault();
            if (validarPassoAtual()) {
              estado.passo = 5;
              renderizarPasso();
            }
          }
        });
      }
    });

    if (btnAvancar) {
      btnAvancar.addEventListener("click", () => {
        if (!validarPassoAtual()) return;
        if (estado.passo < totalPassos) {
          estado.passo += 1;
          renderizarPasso();
        }
      });
    }

    if (btnVoltar) {
      btnVoltar.addEventListener("click", () => {
        if (estado.passo > 1) {
          estado.passo -= 1;
          renderizarPasso();
        }
      });
    }

    botoesLateral.forEach((btn) => {
      btn.addEventListener("click", () => {
        const destino = Number(btn.dataset.irPasso);
        if (destino <= maiorPassoLiberado()) {
          estado.passo = destino;
          renderizarPasso();
        }
      });
    });

    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        const texto = montarMensagemWhatsApp();
        try {
          await navigator.clipboard.writeText(texto);
          avisarStatus("Briefing copiado para a área de transferência.", true);
        } catch (_) {
          const area = document.createElement("textarea");
          area.value = texto;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
          avisarStatus("Briefing copiado para a área de transferência.", true);
        }
      });
    }

    renderizarPasso();
  }

  /* ── 6. Links externos (WhatsApp, Instagram, Maps) e ano atual ────────── */
  if (S.whatsapp) {
    const numero = String(S.whatsapp.numero || "5515988007483").replace(/\D/g, "");
    const urlDireta = `https://wa.me/${numero}?text=${encodeURIComponent(S.whatsapp.mensagem || "")}`;
    document.querySelectorAll("[data-whats]").forEach((a) => {
      a.href = urlDireta;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  const instagramUrl = S.instagramUrl || "https://www.instagram.com/joseaivonaldo/";
  const instagramExibicao = S.instagramExibicao || S.instagram || "@joseaivonaldo";
  document.querySelectorAll("[data-instagram]").forEach((a) => {
    a.href = instagramUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    if (!a.title) a.title = instagramExibicao;
    if (a.hasAttribute("data-instagram-label")) {
      a.textContent = instagramExibicao;
    }
  });

  if (S.mapsUrl) {
    document.querySelectorAll("[data-maps]").forEach((a) => {
      a.href = S.mapsUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  document.querySelectorAll("[data-ano]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
