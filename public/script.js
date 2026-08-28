const API_URL = '/api/tarefas';

const form = document.getElementById('form-tarefa');
const inputId = document.getElementById('tarefa-id');
const inputTitulo = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao');
const lista = document.getElementById('lista-tarefas');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');

async function carregarTarefas() {
  const resp = await fetch(API_URL);
  const tarefas = await resp.json();
  renderizarTarefas(tarefas);
}

function renderizarTarefas(tarefas) {
  lista.innerHTML = '';
  tarefas.forEach((tarefa) => {
    const li = document.createElement('li');
    li.className = 'tarefa' + (tarefa.concluida ? ' concluida' : '');
    li.innerHTML = `
      <input type="checkbox" ${tarefa.concluida ? 'checked' : ''} data-id="${tarefa._id}" class="check-concluida">
      <div class="tarefa-conteudo">
        <div class="tarefa-titulo">${escapeHtml(tarefa.titulo)}</div>
        ${tarefa.descricao ? `<div class="tarefa-descricao">${escapeHtml(tarefa.descricao)}</div>` : ''}
      </div>
      <div class="tarefa-acoes">
        <button class="btn-editar" data-id="${tarefa._id}">Editar</button>
        <button class="btn-excluir" data-id="${tarefa._id}">Excluir</button>
      </div>
    `;
    lista.appendChild(li);
  });
}

function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = inputId.value;
  const corpo = {
    titulo: inputTitulo.value.trim(),
    descricao: inputDescricao.value.trim()
  };

  if (id) {
    await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo)
    });
  } else {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo)
    });
  }

  resetarFormulario();
  carregarTarefas();
});

lista.addEventListener('click', async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('btn-excluir')) {
    if (confirm('Excluir esta tarefa?')) {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      carregarTarefas();
    }
  }

  if (e.target.classList.contains('btn-editar')) {
    const resp = await fetch(`${API_URL}/${id}`);
    const tarefa = await resp.json();
    inputId.value = tarefa._id;
    inputTitulo.value = tarefa.titulo;
    inputDescricao.value = tarefa.descricao || '';
    btnSalvar.textContent = 'Salvar edição';
    btnCancelar.style.display = 'inline-block';
  }
});

lista.addEventListener('change', async (e) => {
  if (e.target.classList.contains('check-concluida')) {
    const id = e.target.dataset.id;
    await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ concluida: e.target.checked })
    });
    carregarTarefas();
  }
});

btnCancelar.addEventListener('click', resetarFormulario);

function resetarFormulario() {
  inputId.value = '';
  inputTitulo.value = '';
  inputDescricao.value = '';
  btnSalvar.textContent = 'Adicionar';
  btnCancelar.style.display = 'none';
}

carregarTarefas();
