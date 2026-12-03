const PRECO_BASE = 15;
const adicionais = [...document.querySelectorAll(".adicional")];
const entregaRadios = [...document.querySelectorAll('input[name="entrega"]')];
const contador = document.getElementById("contador");
const mensagem = document.getElementById("mensagem");
const aceiteLGPD = document.getElementById("aceiteLGPD");
const valorAdicionais = document.getElementById("valorAdicionais");
const valorEntrega = document.getElementById("valorEntrega");
const totalElemento = document.getElementById("total");
const summaryExtras = document.getElementById("summaryExtras");
const summaryDelivery = document.getElementById("summaryDelivery");
const resultado = document.getElementById("resultado");
const botaoFinalizar = document.getElementById("finalizar");

const moeda = valor => valor.toLocaleString("pt-BR", {
  style: "currency", currency: "BRL"
});

function escaparHTML(valor) {
  return String(valor).replace(/[&<>"']/g, caractere => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[caractere]));
}

function selecionados() {
  return adicionais.filter(item => item.checked);
}

function modalidadeSelecionada() {
  return entregaRadios.find(item => item.checked) || null;
}

function atualizarResumo() {
  const extras = selecionados();
  const entrega = modalidadeSelecionada();
  const somaExtras = extras.reduce((soma, item) => soma + Number(item.value), 0);
  const taxaEntrega = entrega ? Number(entrega.value) : 0;
  const total = PRECO_BASE + somaExtras + taxaEntrega;

  contador.textContent = `${extras.length} de 2 selecionados`;
  mensagem.textContent = extras.length === 2
    ? "Limite de adicionais atingido."
    : `Você pode escolher mais ${2 - extras.length}.`;
  mensagem.classList.toggle("error", extras.length === 2);

  valorAdicionais.textContent = moeda(somaExtras);
  valorEntrega.textContent = moeda(taxaEntrega);
  totalElemento.textContent = moeda(total);
  summaryExtras.textContent = extras.length
    ? extras.map(item => item.dataset.name).join(", ")
    : "Nenhum selecionado";
  summaryDelivery.textContent = entrega ? entrega.dataset.name : "Não selecionado";

  adicionais.forEach(item => {
    item.disabled = !item.checked && extras.length >= 2;
    item.closest(".extra-option").classList.toggle("is-disabled", item.disabled);
  });
  return { extras, entrega, somaExtras, taxaEntrega, total };
}

adicionais.forEach(item => {
  item.addEventListener("change", () => {
    if (selecionados().length > 2) {
      item.checked = false;
      mensagem.textContent = "Limite de 2 adicionais. Remova uma opção para trocar.";
      mensagem.classList.add("error");
    }
    atualizarResumo();
  });
});
entregaRadios.forEach(item => item.addEventListener("change", atualizarResumo));

botaoFinalizar.addEventListener("click", () => {
  resultado.className = "result-box";
  resultado.textContent = "";

  if (!aceiteLGPD.checked) {
    resultado.classList.add("error");
    resultado.textContent = "Para continuar, é necessário aceitar o aviso de privacidade.";
    aceiteLGPD.focus();
    return;
  }

  const pedido = atualizarResumo();
  if (!pedido.entrega) {
    resultado.classList.add("error");
    resultado.textContent = "Selecione Balcão, Motoboy Próprio ou Parceiro Terceirizado.";
    document.querySelector(".delivery-options").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const bairro = document.getElementById("bairro").value.trim();
  if (pedido.entrega.value !== "0" && !bairro) {
    resultado.classList.add("error");
    resultado.textContent = "Informe seu bairro para identificar o encaminhamento logístico.";
    document.getElementById("bairro").focus();
    return;
  }

  const lista = pedido.extras.length
    ? pedido.extras.map(item => item.dataset.name).join(", ")
    : "Sem adicionais";

  resultado.innerHTML = `
    <strong>✓ Pedido montado com sucesso!</strong><br>
    Açaí tradicional • 300 mL<br>
    Adicionais: ${lista}<br>
    Recebimento: ${pedido.entrega.dataset.name}<br>
    ${bairro ? `Bairro: ${escaparHTML(bairro)}<br>` : ""}
    <strong>Total: ${moeda(pedido.total)}</strong>
    <br><small>Confirmação demonstrativa: este protótipo não envia o pedido à loja nem processa pagamento.</small>
  `;
  botaoFinalizar.disabled = true;
  botaoFinalizar.innerHTML = 'Pedido finalizado <span>✓</span>';
});

const privacyDialog = document.getElementById("privacyDialog");
document.getElementById("openPrivacy").addEventListener("click", () => privacyDialog.showModal());
document.getElementById("closePrivacy").addEventListener("click", () => privacyDialog.close());
document.getElementById("understoodPrivacy").addEventListener("click", () => privacyDialog.close());

document.querySelectorAll(".arch-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".arch-tab").forEach(button => {
      const active = button === tab;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".arch-content").forEach(panel => {
      const active = panel.id === tab.dataset.tab;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  });
});

atualizarResumo();
