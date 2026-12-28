
const ATRIBUTOS = {
  fisico: "Físico",
  mente: "Mente",
  emocao: "Emoção"
};

const PERICIAS = [
  ["Acrobacia", "fisico"], ["Adestramento", "emocao"], ["Atualidades", "mente"], ["Atletismo", "fisico"], ["bruxaria", "mente"], ["Condução", "fisico"],
  ["Crime", "fisico"], ["Disciplina", "emocao"], ["Enganação", "emocao"], ["Furtividade", "fisico"],
  ["Intimidação", "emocao"], ["Intuição", "emocao"], ["Investigação", "mente"], ["Luta", "fisico"],
  ["Medicina", "mente"], ["Metarlugia", "mente"],  ["Percepção", "mente"], ["Persuasão", "emocao"],
  ["Pontaria", "fisico"], ["Reflexos", "fisico"],  ["Sobrevivência", "mente"], ["Tecnologia", "mente"], ["Vigor", "fisico"]
];

const PERFIS = {
  vigilante: [
    ["Prontidão", 3, "pd", "No início de qualquer conflito, pode gastar 3 PD para ganhar uma rodada extra na qual age antes dos demais personagens e NPCs."],
    ["Guardião", 2, "pd", "Você não costuma deixar seus companheiros desprotegidos. Sua resistência é maior e você pode se colocar na frente de ataques direcionados a aliados."],
    ["Consistência é a Chave", 0, "pd", "Substitui o resultado de um teste pelo seu valor médio."],
    ["Esquiva", 0, "pd", "Uma vez por rodada, você pode tentar evitar um ataque antes que ele o alcance."],
    ["Segunda Chance", 0, "pd", "Você consegue superar resultados desfavoráveis, ignorando uma falha ou até mesmo uma falha crítica."],
    ["Técnica Medicinal", 0, "pd", "Sempre que usa um efeito que cura pontos de vida, ele cura +1 PV (ou +1 PV por dado)."],
    ["Varredura Ampla", 0, "pd", "Quando investiga um ponto de interesse, você pode escolher duas perícias e receber informações de ambas."],
    ["Oportunista", 0, "pd", "Pode preparar uma ação e aguardar o momento mais adequado para executá-la até o fim da cena."]
  ],
  analista: [
    ["Análise", 0, "pd", "Ação. Você recebe marcadores de análise que podem alterar a face de um dado, permitindo até forçar acertos críticos."],
    ["Avaliação", 2, "pd", "Ação. Observe um ser ou ambiente e receba 2d4 para testes relativos ao alvo (+2d4 em um teste ou +1d4 em dois). Não acumula mais que dois dados."],
    ["Foco Mental", 4, "pd", "Quando faz um teste mental, você recebe +1d8 no teste."],
    ["Olhar Infalível", 2, "pd", "Quando faz um teste de examinar, pode rolar novamente um dos dados."],
    ["Amor pela Descoberta", 0, "pd", "Quando examina um ponto de interesse e recebe uma informação nova, recupera 1 PD."],
    ["Leitura de Combate", 0, "pd", "Sempre que gastar uma ação para se defender, recebe marcadores de análise."],
    ["Mentoria", 0, "pd", "Ao ajudar outro personagem, faça um teste da perícia usada contra DT 7. Se passar, o aliado pode substituir um dado dele pela sua RA."],
    ["Na Trilha Certa", 0, "pd", "Conforme novas evidências são descobertas, você recebe um bônus que aumenta durante a investigação, começando em +1."],
    ["Escanear", 0, "pd", "Identifica todos os pontos de interesse que permitem usar uma perícia à sua escolha durante a investigação."],
    ["Seguir uma Referência", 0, "pd", "Pode registrar os resultados obtidos por aliados para utilizá-los depois."]
  ],
  executor: [
    ["Ímpeto", 0, "pd", "Barra com três espaços. Preencha um sempre que falhar em um teste. Apague 1 para receber +1d4 em um teste, ou 3 para aumentar um atributo em um passo até o fim da cena."],
    ["Incansável", 5, "pv", "Uma vez por cena de conflito, gaste 5 PV para fazer uma ação extra."],
    ["Linha de Tiro", 4, "pd", "Proficiência com armas de fogo. Em um ataque com elas, receba +1d10 no teste."],
    ["Estóico", 0, "pd", "+1d6 em testes de trauma. No primeiro teste de trauma de cada cena, recupera 9 PD."],
    ["Ímpeto Fervilhante", 0, "pd", "Você acumula ímpeto no início de cada cena."],
    ["Para Bellum", 0, "pd", "Proficiência com armas de fogo. Seu dano com elas aumenta em +2."],
    ["Primeira Impressão", 0, "pd", "Seu primeiro teste durante uma cena é sempre um crítico."],
    ["Seguir Instinto", 0, "pd", "Sempre que interagir com sucesso, recebe PD."],
    ["Bancar o Herói", 0, "pd", "Pode se colocar em situações perigosas para receber PV temporários e continuar lutando."]
  ]
};

const PREFIXO = "MINIKRAKEN1:";
const LIMITE = 5 * 1024 * 1024;
const $ = seletor => document.querySelector(seletor);

const texto = valor => String(valor ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

const novaFicha = () => ({
  nome: "",
  idade: "",
  altura: "",
  medo: "",
  perfil: "",
  vocacao: "",
  aparencia: "",
  nivel: 1,
  pvAjuste: 0,
  pdAjuste: 0,
  bonusDano: 0,
  foto: "",
  atributos: {
    fisico: 6,
    mente: 6,
    emocao: 6
  },
  dano: 0,
  gasto: 0,
  impeto: 0,
  dados: {},
  pericias: [],
  escolhidas: [],
  habilidades: [],
  itens: [],
  arquivos: []
});

let ficha = novaFicha();
let banco;
let fila = Promise.resolve();

function normalizar(dados) {
  const base = novaFicha();

  for (const chave in base) {
    const valor = dados[chave];

    if (
      typeof valor === typeof base[chave] &&
      Array.isArray(valor) === Array.isArray(base[chave]) &&
      valor !== null
    ) {
      base[chave] = valor;
    }
  }

  if (dados.atributos && typeof dados.atributos === "object") {
    for (const attr of Object.keys(ATRIBUTOS)) {
      const valor = Number(dados.atributos[attr]);
      base.atributos[attr] = [6, 8, 10, 12].includes(valor) ? valor : 6;
    }
  } else if (dados.maior && ATRIBUTOS[dados.maior]) {
    base.atributos[dados.maior] = 8;
  }

  return base;
}

function abrirBanco() {
  return new Promise((ok, erro) => {
    const pedido = indexedDB.open("arquivo-rpg", 1);

    pedido.onupgradeneeded = () => pedido.result.createObjectStore("fichas");
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => erro(pedido.error);
  });
}

function salvar() {
  if (!banco) return;

  const copia = structuredClone(ficha);

  fila = fila.then(() => new Promise(ok => {
    const transacao = banco.transaction("fichas", "readwrite");

    transacao.objectStore("fichas").put(copia, "atual");

    transacao.oncomplete = () => {
      $("#status").textContent = "Salvo neste navegador";
      ok();
    };

    transacao.onabort = () => {
      $("#status").textContent = "Não foi possível salvar. Exporte a ficha.";
      ok();
    };
  }));
}

function atualizar() {
  salvar();
  desenhar();
}

function nivel() {
  return Math.max(1, Math.floor(Number(ficha.nivel)) || 1);
}

function faces(attr) {
  return ficha.atributos[attr] || 6;
}

function melhoriasDisponiveis() {
  return 1 + Math.floor(nivel() / 3);
}

function melhoriasUsadas() {
  return Object.values(ficha.atributos)
    .reduce((total, dado) => total + (dado - 6) / 2, 0);
}

function melhorarAtributo(attr) {
  if (!ATRIBUTOS[attr]) return;

  if (melhoriasUsadas() >= melhoriasDisponiveis()) {
    return mostrar("Você ainda não desbloqueou outra melhoria de atributo.");
  }

  if (faces(attr) >= 12) {
    return mostrar("Esse atributo já atingiu D12.");
  }

  ficha.atributos[attr] += 2;

  atualizar();
  mostrar(`${ATRIBUTOS[attr]} aumentado para D${faces(attr)}!`);
}

function maximos() {
  const extra = nivel() - 1;

  return {
    pv: 4 + faces("fisico") + extra * (faces("fisico") / 2 + 2) + Number(ficha.pvAjuste || 0),
    pd: 8 + faces("emocao") + extra * (faces("mente") / 2 + 1) + Number(ficha.pdAjuste || 0)
  };
}

function todasPericias() {
  return PERICIAS.map(([nome, attr]) => ({ nome, attr }))
    .concat(ficha.pericias.map(p => ({ ...p, propria: true })));
}

function rolar(lados) {
  return Math.floor(Math.random() * lados) + 1;
}

function mostrar(mensagem) {
  $("#resultado").textContent = mensagem;
  $("#resultado").hidden = false;
}

function testar(nome) {
  const pericia = todasPericias().find(p => p.nome === nome);

  if (!pericia) return;

  const ladosP = ficha.dados[nome] || 4;
  const ladosA = faces(pericia.attr);
  const p = rolar(ladosP);
  const a = rolar(ladosA);
  const ladosB = Number($("#dadoBonus").value);
  const b = ladosB ? rolar(ladosB) : 0;
  const mod = Number($("#modificador").value) || 0;

  mostrar(
    `${nome}: d${ladosP} [${p}] + d${ladosA} [${a}]${ladosB ? ` + d${ladosB} [${b}]` : ""}${mod ? ` + ${mod}` : ""} = ${p + a + b + mod} (RA ${Math.max(p, a)})`
  );
}

function danificar(nome) {
  const pericia = todasPericias().find(p => p.nome === nome);

  if (!pericia) return;

  const p = rolar(ficha.dados[nome] || 4);
  const a = rolar(faces(pericia.attr));
  const bonus = Number(ficha.bonusDano) || 0;

  const metadeP = p / 2;
  const metadeA = a / 2;

  const danoP = metadeP === 0.5 ? 1 : Math.floor(metadeP);
  const danoA = metadeA === 0.5 ? 1 : Math.floor(metadeA);

  const ra = Math.max(p, a);
  const total = ra + danoP + danoA + bonus;

  mostrar(
    `Dano (${nome}): perícia [${p}], atributo [${a}]. RA ${ra} + ${danoP} + ${danoA}${bonus ? ` + ${bonus}` : ""} = ${total}`
  );
}

function cartaoHabilidade([nome, custo, recurso, desc], rotulo, botoes) {
  return `<article class="cartao"><h4>${texto(nome)}${custo ? ` (${texto(custo)} ${recurso === "pv" ? "PV" : "PD"})` : ""}</h4><small>${texto(rotulo)}</small><p>${texto(desc)}</p>${botoes}</article>`;
}

function botaoUsar(custo, recurso) {
  return custo
    ? `<button data-usar="${texto(recurso)}" data-custo="${texto(custo)}">Usar</button> `
    : "";
}

function desenharHabilidades() {
  const minhas = [];
  let proprias = 0;
  let outras = 0;

  if (PERFIS[ficha.perfil]) {
    const principal = PERFIS[ficha.perfil][0];

    minhas.push(
      cartaoHabilidade(principal, "Principal", botaoUsar(principal[1], principal[2]))
    );
  }

  for (const [perfil, lista] of Object.entries(PERFIS)) {
    for (const hab of lista) {
      if (!ficha.escolhidas.includes(hab[0]) || (perfil === ficha.perfil && hab === lista[0])) {
        continue;
      }

      perfil === ficha.perfil ? proprias++ : outras++;

      minhas.push(
        cartaoHabilidade(
          hab,
          perfil,
          botaoUsar(hab[1], hab[2]) +
          `<button data-escolher="${texto(hab[0])}">Remover</button>`
        )
      );
    }
  }

  ficha.habilidades.forEach((h, i) => {
    minhas.push(
      cartaoHabilidade(
        [h.nome, h.custo, h.recurso, h.desc],
        h.origem,
        botaoUsar(h.custo, h.recurso) +
        `<button data-apagar="habilidades" data-indice="${i}">Remover</button>`
      )
    );
  });

  $("#minhas").innerHTML = minhas.join("") || "<p>Escolha um perfil na aba Personagem.</p>";

  $("#contagem").textContent =
    `Do seu perfil: ${proprias} de ${1 + Math.floor(nivel() / 3)}. De outro perfil: ${outras} de ${nivel() >= 5 ? 1 : 0}. A principal não entra na conta.`;

  const filtro = $("#filtro").value;

  $("#catalogo").innerHTML = (PERFIS[filtro] || [])
    .filter((h, i) => !ficha.escolhidas.includes(h[0]) && !(filtro === ficha.perfil && i === 0))
    .map(h => cartaoHabilidade(
      h,
      filtro,
      `<button data-escolher="${texto(h[0])}">Adicionar</button>`
    ))
    .join("");
}

function desenhar() {
  const max = maximos();

  $("#pv").textContent = `${max.pv - ficha.dano} / ${max.pv}`;
  $("#pd").textContent = `${max.pd - ficha.gasto} / ${max.pd}`;

  $("#impeto").hidden = ficha.perfil !== "executor";

  document.querySelectorAll("[data-impeto]").forEach(b => {
    b.classList.toggle("cheio", Number(b.dataset.impeto) <= ficha.impeto);
  });

  $("#foto").hidden = !ficha.foto;

  if (ficha.foto) {
    $("#foto").src = ficha.foto;
  } else {
    $("#foto").removeAttribute("src");
  }

  $("#semFoto").hidden = !!ficha.foto;
  $("#addFoto").hidden = !!ficha.foto;
  $("#acoesFoto").hidden = !ficha.foto;

  const usadas = melhoriasUsadas();
  const disponiveis = melhoriasDisponiveis();

  $("#atributosDisponiveis").textContent =
    `Melhorias utilizadas: ${usadas}/${disponiveis}`;

  $("#listaAtributos").innerHTML = Object.entries(ATRIBUTOS)
    .map(([id, nome]) => `
    <article class="cartao">
      <h4>${nome}: D${faces(id)}</h4>
      <button data-dado="${faces(id)}">Rolar</button>
      <button data-melhorar="${id}" ${usadas >= disponiveis || faces(id) >= 12 ? "disabled" : ""}>+</button>
    </article>
  `)
    .join("");

  const pericias = todasPericias();

  const usados = pericias.reduce(
    (soma, p) => soma + ((ficha.dados[p.nome] || 4) - 4) / 2,
    0
  );

  $("#pontos").textContent =
    `Pontos usados: ${usados} de ${6 + faces("mente")} (cada aumento de dado gasta 1).`;

  $("#listaPericias").innerHTML = pericias.map(p => {
    const nome = texto(p.nome);

    const opcoes = [4, 6, 8, 10, 12]
      .map(d => `<option value="${d}"${(ficha.dados[p.nome] || 4) === d ? " selected" : ""}>D${d}</option>`)
      .join("");

    const dano = p.propria || p.nome === "Luta" || p.nome === "Pontaria"
      ? ` <button data-dano="${nome}">Dano</button>`
      : "";

    const apagar = p.propria
      ? ` <button data-apagar="pericias" data-indice="${ficha.pericias.findIndex(x => x.nome === p.nome)}">Remover</button>`
      : "";

    return `
      <div class="pericia">
        <span>${nome} <small>(${ATRIBUTOS[p.attr] || ""} D${faces(p.attr)})</small></span>
        <select data-pericia="${nome}" aria-label="Dado de ${nome}">
          ${opcoes}
        </select>
        <div>
          <button data-testar="${nome}">Testar</button>
          ${dano}
          ${apagar}
        </div>
      </div>
    `;
  }).join("");

  desenharHabilidades();

  $("#listaItens").innerHTML = ficha.itens.map((item, i) => `
    <article class="cartao">
      ${String(item.imagem).startsWith("data:image/") ? `<img src="${texto(item.imagem)}" alt="${texto(item.nome)}">` : ""}
      <h4>${texto(item.nome)} x${texto(item.qtd)}</h4>
      <p>${texto(item.desc)}</p>
      <button data-apagar="itens" data-indice="${i}">Remover</button>
    </article>
  `).join("");

  $("#listaArquivos").innerHTML = ficha.arquivos.map((a, i) => `
    <div class="cartao">
      <a href="${String(a.dados).startsWith("data:") ? texto(a.dados) : ""}" download="${texto(a.nome)}">${texto(a.nome)}</a>
      <button data-apagar="arquivos" data-indice="${i}">Remover</button>
    </div>
  `).join("");
}

function preencher() {
  document.querySelectorAll("[data-campo]").forEach(campo => {
    campo.value = ficha[campo.dataset.campo];
  });

  if (PERFIS[ficha.perfil]) {
    $("#filtro").value = ficha.perfil;
  }

  desenhar();
}

function lerArquivo(arquivo) {
  return new Promise((ok, erro) => {
    const leitor = new FileReader();

    leitor.onload = () => ok(leitor.result);
    leitor.onerror = () => erro(leitor.error);

    leitor.readAsDataURL(arquivo);
  });
}

async function lerImagem(arquivo) {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, 900 / Math.max(imagem.width, imagem.height));

  const tela = document.createElement("canvas");

  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);

  tela.getContext("2d").drawImage(imagem, 0, 0, tela.width, tela.height);

  return tela.toDataURL("image/webp", 0.85);
}

async function gerarCodigo() {
  const fluxo = new Blob([JSON.stringify(ficha)])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));

  const url = await lerArquivo(await new Response(fluxo).blob());

  return PREFIXO + url.slice(url.indexOf(",") + 1);
}

async function decodificar(codigo) {
  const limpo = codigo.replace(/\s/g, "");

  if (!limpo.startsWith(PREFIXO)) {
    throw new Error("prefixo");
  }

  const resposta = await fetch(
    "data:application/octet-stream;base64," + limpo.slice(PREFIXO.length)
  );

  const fluxo = resposta.body.pipeThrough(
    new DecompressionStream("gzip")
  );

  const dados = await new Response(fluxo).json();

  if (!dados || !Array.isArray(dados.itens) || !dados.dados) {
    throw new Error("formato");
  }

  return normalizar(dados);
}

function confirmar(pergunta) {
  const caixa = $("#confirmacao");

  $("#pergunta").textContent = pergunta;
  caixa.returnValue = "nao";
  caixa.showModal();

  return new Promise(ok => {
    caixa.addEventListener(
      "close",
      () => ok(caixa.returnValue === "sim"),
      { once: true }
    );
  });
}

async function substituir(nova, pergunta) {
  if (!await confirmar(pergunta)) return;

  ficha = nova;

  preencher();
  salvar();
  mostrar("Ficha substituída.");
}

document.addEventListener("click", evento => {
  const botao = evento.target.closest("button");

  if (!botao) return;

  const d = botao.dataset;

  if (d.aba) {
    document.querySelectorAll("main section").forEach(s => {
      s.hidden = s.id !== d.aba;
    });

    document.querySelectorAll("nav button").forEach(b => {
      b.classList.toggle("ativa", b === botao);
    });

  } else if (d.dado) {
    mostrar(`d${d.dado}: ${rolar(Number(d.dado))}`);

  } else if (d.melhorar) {
    melhorarAtributo(d.melhorar);

  } else if (d.testar) {
    testar(d.testar);

  } else if (d.dano) {
    danificar(d.dano);

  } else if (d.recurso) {
    const chave = d.recurso === "pv" ? "dano" : "gasto";

    ficha[chave] = Math.max(
      0,
      Math.min(maximos()[d.recurso], ficha[chave] - Number(d.valor))
    );

    atualizar();

  } else if (d.usar) {
    const chave = d.usar === "pv" ? "dano" : "gasto";
    const sigla = d.usar === "pv" ? "PV" : "PD";

    if (maximos()[d.usar === "pv" ? "pv" : "pd"] - ficha[chave] < Number(d.custo)) {
      return mostrar(`${sigla} insuficiente.`);
    }

    ficha[chave] += Number(d.custo);

    mostrar(`Gastou ${d.custo} ${sigla}.`);
    atualizar();

  } else if (d.impeto) {
    const n = Number(d.impeto);

    ficha.impeto = ficha.impeto === n ? n - 1 : n;

    atualizar();

  } else if (d.escolher) {
    ficha.escolhidas = ficha.escolhidas.includes(d.escolher)
      ? ficha.escolhidas.filter(n => n !== d.escolher)
      : [...ficha.escolhidas, d.escolher];

    atualizar();

  } else if (d.apagar) {
    const [removido] = ficha[d.apagar].splice(Number(d.indice), 1);

    if (d.apagar === "pericias") {
      delete ficha.dados[removido.nome];
    }

    atualizar();
  }
});

document.querySelectorAll("[data-campo]").forEach(campo => {
  campo.addEventListener("input", () => {
    const chave = campo.dataset.campo;

    ficha[chave] = campo.type === "number"
      ? Number(campo.value)
      : campo.value;

    if (chave === "perfil" && campo.value) {
      $("#filtro").value = campo.value;
    }

    atualizar();
  });
});

$("#listaPericias").addEventListener("change", evento => {
  if (!evento.target.dataset.pericia) return;

  ficha.dados[evento.target.dataset.pericia] = Number(evento.target.value);

  atualizar();
});

$("#filtro").addEventListener("change", desenharHabilidades);

$("#dados").innerHTML = [4, 6, 8, 10, 12, 20]
  .map(d => `<button data-dado="${d}">d${d}</button>`)
  .join("");

$("#arquivoFoto").addEventListener("change", async evento => {
  const arquivo = evento.target.files[0];

  evento.target.value = "";

  if (!arquivo) return;

  try {
    ficha.foto = await lerImagem(arquivo);
    atualizar();
  } catch {
    mostrar("Não consegui abrir essa imagem.");
  }
});

$("#removerFoto").addEventListener("click", () => {
  ficha.foto = "";
  atualizar();
});

$("#novaPericia").addEventListener("submit", evento => {
  evento.preventDefault();

  const form = evento.target;
  const nome = form.elements.nome.value.trim();

  if (!nome || todasPericias().some(p => p.nome.toLowerCase() === nome.toLowerCase())) {
    return mostrar("Essa perícia já existe.");
  }

  ficha.pericias.push({
    nome,
    attr: form.elements.attr.value
  });

  form.reset();
  atualizar();
});

$("#novaHabilidade").addEventListener("submit", evento => {
  evento.preventDefault();

  const dados = Object.fromEntries(new FormData(evento.target));

  ficha.habilidades.push({
    ...dados,
    custo: Number(dados.custo) || 0
  });

  evento.target.reset();
  atualizar();
});

$("#novoItem").addEventListener("submit", async evento => {
  evento.preventDefault();

  const form = evento.target;
  const arquivo = form.elements.imagem.files[0];

  const item = {
    nome: form.elements.nome.value,
    qtd: Number(form.elements.qtd.value) || 1,
    desc: form.elements.desc.value,
    imagem: ""
  };

  try {
    if (arquivo) {
      item.imagem = await lerImagem(arquivo);
    }
  } catch {
    return mostrar("Não consegui abrir essa imagem.");
  }

  ficha.itens.push(item);

  form.reset();
  atualizar();
});

$("#anexos").addEventListener("change", async evento => {
  const lista = [...evento.target.files];

  evento.target.value = "";

  for (const arquivo of lista) {
    if (arquivo.size > LIMITE) {
      mostrar(`${arquivo.name} passa de 5 MB.`);
      continue;
    }

    ficha.arquivos.push({
      nome: arquivo.name,
      dados: await lerArquivo(arquivo)
    });
  }

  atualizar();
});

$("#gerar").addEventListener("click", async () => {
  $("#saida").value = await gerarCodigo();
  mostrar("Código gerado.");
});

$("#copiar").addEventListener("click", async () => {
  $("#saida").value = await gerarCodigo();

  try {
    await navigator.clipboard.writeText($("#saida").value);
    mostrar("Código copiado.");
  } catch {
    $("#saida").select();
    mostrar("Copie o texto selecionado.");
  }
});

$("#baixar").addEventListener("click", async () => {
  const link = document.createElement("a");

  link.href = URL.createObjectURL(
    new Blob([await gerarCodigo()], { type: "text/plain" })
  );

  link.download = `${ficha.nome || "ficha"}.txt`;
  link.click();

  URL.revokeObjectURL(link.href);
});

$("#arquivoCodigo").addEventListener("change", async evento => {
  const arquivo = evento.target.files[0];

  evento.target.value = "";

  if (arquivo) {
    $("#entrada").value = await arquivo.text();
  }
});

$("#importar").addEventListener("click", async () => {
  let nova;

  try {
    nova = await decodificar($("#entrada").value);
  } catch {
    return mostrar("Código inválido ou incompleto. A ficha atual não foi alterada.");
  }

  substituir(
    nova,
    "Importar este código vai substituir a ficha atual. Continuar?"
  );
});

$("#limpar").addEventListener("click", () => {
  substituir(
    novaFicha(),
    "Apagar a ficha atual e começar uma nova?"
  );
});

async function iniciar() {
  try {
    banco = await abrirBanco();

    const salva = await new Promise((ok, erro) => {
      const pedido = banco.transaction("fichas")
        .objectStore("fichas")
        .get("atual");

      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => erro(pedido.error);
    });

    if (salva) {
      ficha = normalizar(salva);
    }

    $("#status").textContent = "Salvo neste navegador";

  } catch {
    $("#status").textContent = "Salvamento indisponível. Exporte a ficha.";
  }

  preencher();
}

iniciar();