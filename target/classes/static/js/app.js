const API_URL = '/api/tarefas';

let tarefaParaExcluirId = null;


/**
 * @param {string} mensagem
 * @param {boolean} isSuccess
 */
function exibirMensagem(mensagem, isSuccess) {
    const msgDiv = document.getElementById('mensagem');
    if (msgDiv) {
        msgDiv.textContent = mensagem;
        msgDiv.className = 'mensagem';

        if (isSuccess) {
            msgDiv.classList.add('alert-success');
        } else {
            msgDiv.classList.add('alert-error');
        }
        
        msgDiv.style.display = 'block';

        setTimeout(() => {
            msgDiv.style.display = 'none';
            msgDiv.textContent = '';
        }, 5000);
    }
}


function limparErros() {
    document.querySelectorAll('.error').forEach(span => {
        span.textContent = '';
    });
}

/**
 * @param {FormData} formData
 * @returns {Object}
 */
function formDataToJson(formData) {
    const object = {};
    formData.forEach((value, key) => {
        object[key] = value;
    });
    return object;
}

/**
 * @param {number} id
 * @param {string} titulo
 */
function solicitarExclusao(id, titulo) {
    tarefaParaExcluirId = id;
    
    document.getElementById('modal-tarefa-info').textContent = `Tarefa: "${titulo}" (ID: ${id})`;
    
    document.getElementById('modal-excluir').style.display = 'flex'; 
}

function fecharModal() {
    tarefaParaExcluirId = null;
    document.getElementById('modal-excluir').style.display = 'none';
}

function confirmarExclusao() {
    if (!tarefaParaExcluirId) return;

    fetch(`${API_URL}/${tarefaParaExcluirId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (response.ok) {
            exibirMensagem('Tarefa excluída com sucesso!', true);
            if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
                carregarTarefas();
            }
        } else {
            exibirMensagem('Erro ao excluir tarefa.', false);
        }
    })
    .catch(error => {
        console.error('Erro de rede:', error);
        exibirMensagem('Erro de conexão ao excluir tarefa.', false);
    })
    .finally(() => {
        fecharModal();
    });
}

/**
 *
 * @param {string} dateString
 * @returns {string}
 */
function formatarData(dateString) {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
}


function carregarTarefas() {
    const tbody = document.querySelector('#lista-tarefas table tbody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="5" class="loading-message">Carregando tarefas...</td></tr>';

    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error('Erro ao buscar tarefas: ' + response.statusText);
            }
            return response.json();
        })
        .then(tarefas => {
            tbody.innerHTML = '';

            if (tarefas.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="empty-message">Nenhuma tarefa cadastrada. Adicione uma nova!</td></tr>';
                return;
            }

            tarefas.forEach(tarefa => {
                const isAtrasada = new Date(tarefa.dataTermino) < new Date(new Date().setHours(0, 0, 0, 0));
                const statusClass = isAtrasada ? 'status-atrasada' : 'status-ok';
                const statusText = isAtrasada ? 'ATRASADA' : 'OK';

                const row = tbody.insertRow();

                row.insertCell().textContent = tarefa.responsavel;

                const tituloDetalheCell = row.insertCell();
                tituloDetalheCell.innerHTML = `
                    <span>${tarefa.titulo}</span>
                    ${tarefa.detalhamento ? `<p class="detalhamento">${tarefa.detalhamento}</p>` : ''}
                `;

                row.insertCell().textContent = formatarData(tarefa.dataTermino);

                const statusCell = row.insertCell();
                statusCell.className = statusClass;
                statusCell.textContent = statusText;
                
                const acoesCell = row.insertCell();
                acoesCell.innerHTML = `
                    <a href="/editar-tarefa.html?id=${tarefa.id}" class="btn-secondary btn-small">
                        Editar
                    </a>
                    <button onclick="solicitarExclusao(${tarefa.id}, '${tarefa.titulo}')" class="btn-danger btn-small">
                        Excluir
                    </button>
                `;
            });
        })
        .catch(error => {
            console.error('Erro:', error);
            tbody.innerHTML = `<tr><td colspan="5" class="empty-message alert-error">Falha ao carregar tarefas. Verifique a API.</td></tr>`;
        });
}

/**
 * @param {Event} event
 */
function handleSubmit(event) {
    event.preventDefault();
    limparErros();

    const form = event.target;
    const formData = new FormData(form);
    const data = formDataToJson(formData);

    const isEdit = data.id && data.id !== '';
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `${API_URL}/${data.id}` : API_URL;

    if (!isEdit) {
        delete data.id;
    }
    
    let isValid = true;
    if (!data.titulo) {
        document.getElementById('error-titulo').textContent = 'O título é obrigatório.';
        isValid = false;
    }
    if (!data.responsavel) {
        document.getElementById('error-responsavel').textContent = 'O responsável é obrigatório.';
        isValid = false;
    }
    if (!data.dataTermino) {
        document.getElementById('error-dataTermino').textContent = 'A data de término é obrigatória.';
        isValid = false;
    }

    if (!isValid) return;

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(async response => {
        const isJson = response.headers.get('content-type')?.includes('application/json');
        const responseData = isJson ? await response.json() : await response.text();

        if (response.ok) {
            exibirMensagem(`Tarefa ${isEdit ? 'atualizada' : 'criada'} com sucesso!`, true);
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 1000);
        } else {
            const errorMsg = isJson && responseData.message ? responseData.message : responseData.toString();
            exibirMensagem(`Falha ao salvar a tarefa: ${errorMsg}`, false);
        }
    })
    .catch(error => {
        console.error('Erro de rede:', error);
        exibirMensagem('Erro de conexão com o servidor.', false);
    });
}

function preencherFormularioEdicao() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const form = document.getElementById('form-tarefa');

    if (!id || !form) return;

    fetch(`${API_URL}/${id}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Tarefa não encontrada.');
            }
            return response.json();
        })
        .then(tarefa => {
            document.getElementById('id').value = tarefa.id;
            document.getElementById('titulo').value = tarefa.titulo;
            document.getElementById('responsavel').value = tarefa.responsavel;
            document.getElementById('dataTermino').value = tarefa.dataTermino; 
            document.getElementById('detalhamento').value = tarefa.detalhamento || '';
            
            const idDisplay = document.getElementById('tarefa-id-display');
            if (idDisplay) idDisplay.textContent = tarefa.id;
        })
        .catch(error => {
            console.error(error);
            exibirMensagem('Não foi possível carregar os dados da tarefa para edição.', false);
        });
}


// --- INICIALIZAÇÃO GERAL ---

document.addEventListener('DOMContentLoaded', () => {
    const pathname = window.location.pathname;
    
    if (pathname === '/' || pathname === '/index.html') {
        carregarTarefas();
    }

    const form = document.getElementById('form-tarefa');
    if (form) {
        form.addEventListener('submit', handleSubmit);
        
        if (pathname === '/editar-tarefa.html') {
            preencherFormularioEdicao();
        }
    }
});