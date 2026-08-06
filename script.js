const CHAVE_ARMAZENAMENTO = "tarefas";

let tarefas = carregarTarefas();
let filtroAtual = "todas";
let timeoutMensagem;

const inputTarefa = document.getElementById("inputTarefa");
const formTarefa = document.getElementById("formTarefa");
const listaTarefas = document.getElementById("listaTarefas");
const mensagem = document.getElementById("mensagem");
const contador = document.getElementById("contador");
const btnLimpar = document.getElementById("btnLimpar");
const botoesFiltro = document.querySelectorAll(".filtro");

formTarefa.addEventListener("submit", (evento) => {
  evento.preventDefault();
  adicionarTarefa();
});

btnLimpar.addEventListener("click", limparLista);

botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroAtual = botao.dataset.filtro;
    botoesFiltro.forEach((b) => b.classList.remove("ativo"));
    botao.classList.add("ativo");
    renderizarTarefas();
  });
});

function carregarTarefas() {
  const salvas = localStorage.getItem(CHAVE_ARMAZENAMENTO);
  return salvas ? JSON.parse(salvas) : [];
}

function salvarTarefas() {
  localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(tarefas));
}

function mostrarMensagem(texto, tipo = "sucesso") {
  clearTimeout(timeoutMensagem);
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
  timeoutMensagem = setTimeout(() => {
    mensagem.textContent = "";
    mensagem.className = "mensagem";
  }, 2500);
}

function adicionarTarefa() {
  const texto = inputTarefa.value.trim();

  if (texto === "") {
    mostrarMensagem("Por favor, insira uma tarefa antes de adicionar.", "erro");
    inputTarefa.focus();
    return;
  }

  tarefas.push({
    id: Date.now(),
    texto,
    concluida: false,
  });

  salvarTarefas();
  mostrarMensagem("Tarefa adicionada com sucesso!");
  inputTarefa.value = "";
  inputTarefa.focus();
  renderizarTarefas();
}

function removerTarefa(id) {
  tarefas = tarefas.filter((tarefa) => tarefa.id !== id);
  salvarTarefas();
  mostrarMensagem("Tarefa removida.");
  renderizarTarefas();
}

function alternarConcluida(id) {
  const tarefa = tarefas.find((tarefa) => tarefa.id === id);
  if (tarefa) {
    tarefa.concluida = !tarefa.concluida;
    salvarTarefas();
    renderizarTarefas();
  }
}

function editarTarefa(id, elementoTexto) {
  const tarefa = tarefas.find((tarefa) => tarefa.id === id);
  if (!tarefa) return;

  const input = document.createElement("input");
  input.type = "text";
  input.value = tarefa.texto;
  input.className = "input-edicao";

  elementoTexto.replaceWith(input);
  input.focus();
  input.select();

  const salvarEdicao = () => {
    const novoTexto = input.value.trim();
    if (novoTexto !== "") {
      tarefa.texto = novoTexto;
      salvarTarefas();
    }
    renderizarTarefas();
  };

  input.addEventListener("blur", salvarEdicao);
  input.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") input.blur();
    if (evento.key === "Escape") renderizarTarefas();
  });
}

function limparLista() {
  if (tarefas.length === 0) return;
  tarefas = [];
  salvarTarefas();
  renderizarTarefas();
  mostrarMensagem("Lista de tarefas limpa!");
}

function tarefasFiltradas() {
  if (filtroAtual === "pendentes") return tarefas.filter((tarefa) => !tarefa.concluida);
  if (filtroAtual === "concluidas") return tarefas.filter((tarefa) => tarefa.concluida);
  return tarefas;
}

function renderizarTarefas() {
  listaTarefas.innerHTML = "";
  const visiveis = tarefasFiltradas();

  if (visiveis.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent =
      tarefas.length === 0
        ? "Nenhuma tarefa ainda. Adicione a primeira!"
        : "Nenhuma tarefa nesse filtro.";
    listaTarefas.appendChild(vazio);
  } else {
    visiveis.forEach((tarefa) => {
      listaTarefas.appendChild(criarItemTarefa(tarefa));
    });
  }

  atualizarContador();
}

function criarItemTarefa(tarefa) {
  const item = document.createElement("li");
  item.className = tarefa.concluida ? "concluida" : "";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "checkbox-tarefa";
  checkbox.checked = tarefa.concluida;
  checkbox.addEventListener("change", () => alternarConcluida(tarefa.id));

  const texto = document.createElement("span");
  texto.textContent = tarefa.texto;
  texto.className = "texto-tarefa";

  const botoes = document.createElement("div");
  botoes.className = "botoes-tarefa";

  const botaoEditar = document.createElement("button");
  botaoEditar.textContent = "Editar";
  botaoEditar.className = "editar";
  botaoEditar.addEventListener("click", () => editarTarefa(tarefa.id, texto));

  const botaoRemover = document.createElement("button");
  botaoRemover.textContent = "Excluir";
  botaoRemover.className = "remover";
  botaoRemover.addEventListener("click", () => removerTarefa(tarefa.id));

  botoes.appendChild(botaoEditar);
  botoes.appendChild(botaoRemover);

  item.appendChild(checkbox);
  item.appendChild(texto);
  item.appendChild(botoes);

  return item;
}

function atualizarContador() {
  const pendentes = tarefas.filter((tarefa) => !tarefa.concluida).length;
  contador.textContent =
    tarefas.length === 0
      ? ""
      : `${pendentes} tarefa${pendentes !== 1 ? "s" : ""} pendente${pendentes !== 1 ? "s" : ""}`;
}

renderizarTarefas();