// ConsultaCEP Inteligente - JavaScript original para revisão
const STORAGE_KEY = 'consultacep_historico';
const THEME_KEY = 'consultacep_tema';

const cepForm = document.querySelector('#cepForm');
const cepInput = document.querySelector('#cepInput');
const resultContainer = document.querySelector('#resultContainer');
const statusMessage = document.querySelector('#statusMessage');
const historyList = document.querySelector('#historyList');
const clearHistoryButton = document.querySelector('#clearHistoryButton');
const clearFormButton = document.querySelector('#clearFormButton');
const themeButton = document.querySelector('#themeButton');
const menuButton = document.querySelector('#menuButton');
const mainNav = document.querySelector('#mainNav');

let history = loadHistory();

function onlyNumbers(value) {
  return value.replace(/\D/g, '');
}

function formatCep(value) {
  const digits = onlyNumbers(value).slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`.trim();
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.warn('Histórico inválido no Local Storage:', error);
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function addToHistory(address) {
  history = history.filter((item) => item.cep !== address.cep);
  history.unshift({ ...address, savedAt: new Date().toISOString() });
  history = history.slice(0, 8);
  saveHistory();
  renderHistory();
}

function field(label, value) {
  const wrapper = document.createElement('div');
  wrapper.className = 'address-field';
  wrapper.innerHTML = `<strong>${label}</strong><span>${value || 'Não informado'}</span>`;
  return wrapper;
}

function renderAddress(address, source = 'api') {
  resultContainer.innerHTML = '';

  const article = document.createElement('article');
  article.className = 'result-card';

  const title = document.createElement('h3');
  title.textContent = `Resultado para o CEP ${address.cep}`;

  const grid = document.createElement('div');
  grid.className = 'address-grid';
  grid.append(
    field('Logradouro', address.logradouro),
    field('Bairro', address.bairro),
    field('Cidade', address.localidade),
    field('Estado', address.uf),
    field('DDD', address.ddd),
    field('Complemento', address.complemento)
  );

  const copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.className = 'secondary';
  copyButton.textContent = 'Copiar endereço';
  copyButton.addEventListener('click', () => copyAddress(address));

  article.append(title, grid, copyButton);
  resultContainer.appendChild(article);
  setStatus(source === 'cache' ? 'Dados carregados do histórico salvo.' : 'Consulta realizada com sucesso.', 'success');
}

async function copyAddress(address) {
  const text = `${address.logradouro || ''}, ${address.bairro || ''} - ${address.localidade}/${address.uf} - CEP ${address.cep}`;
  try {
    await navigator.clipboard.writeText(text);
    setStatus('Endereço copiado para a área de transferência.', 'success');
  } catch (error) {
    setStatus('Não foi possível copiar automaticamente. Copie manualmente o resultado exibido.', 'error');
  }
}

async function fetchAddress(cep) {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!response.ok) {
    throw new Error('Falha de comunicação com a API. Tente novamente.');
  }
  const data = await response.json();
  if (data.erro) {
    throw new Error('CEP não encontrado. Verifique o número digitado.');
  }
  return data;
}

function renderHistory() {
  historyList.innerHTML = '';

  if (history.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Nenhuma consulta salva ainda.';
    historyList.appendChild(empty);
    return;
  }

  history.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'history-item';
    card.innerHTML = `
      <h3>${item.cep}</h3>
      <p>${item.logradouro || 'Logradouro não informado'} - ${item.localidade}/${item.uf}</p>
      <div class="history-actions">
        <button type="button" class="secondary" data-action="view" data-cep="${item.cep}">Ver</button>
        <button type="button" class="secondary danger" data-action="remove" data-cep="${item.cep}">Remover</button>
      </div>
    `;
    historyList.appendChild(card);
  });
}

function removeFromHistory(cep) {
  history = history.filter((item) => item.cep !== cep);
  saveHistory();
  renderHistory();
  setStatus('Item removido do histórico.', 'success');
}

function applyTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
  }
}

function toggleTheme() {
  document.body.classList.toggle('dark');
  localStorage.setItem(THEME_KEY, document.body.classList.contains('dark') ? 'dark' : 'light');
}

function initLazyImages() {
  const lazyImages = document.querySelectorAll('.lazy-img[data-src]');

  const loadImage = (image) => {
    image.src = image.dataset.src;
    image.addEventListener('load', () => image.classList.add('loaded'), { once: true });
    image.removeAttribute('data-src');
  };

  if (!('IntersectionObserver' in window)) {
    lazyImages.forEach(loadImage);
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        loadImage(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { rootMargin: '120px' });

  lazyImages.forEach((image) => observer.observe(image));
}

cepInput.addEventListener('input', () => {
  cepInput.value = formatCep(cepInput.value);
});

cepForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const cep = onlyNumbers(cepInput.value);

  if (cep.length !== 8) {
    setStatus('Digite um CEP válido com 8 números.', 'error');
    resultContainer.innerHTML = '';
    return;
  }

  const cachedAddress = history.find((item) => item.cep === formatCep(cep));
  if (cachedAddress) {
    renderAddress(cachedAddress, 'cache');
    return;
  }

  try {
    setStatus('Consultando API ViaCEP...');
    const data = await fetchAddress(cep);
    const address = { ...data, cep: formatCep(data.cep || cep) };
    renderAddress(address, 'api');
    addToHistory(address);
  } catch (error) {
    resultContainer.innerHTML = '';
    setStatus(error.message, 'error');
  }
});

historyList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const cep = button.dataset.cep;
  const item = history.find((address) => address.cep === cep);

  if (button.dataset.action === 'view' && item) {
    cepInput.value = item.cep;
    renderAddress(item, 'cache');
    document.querySelector('#consulta').scrollIntoView({ behavior: 'smooth' });
  }

  if (button.dataset.action === 'remove') {
    removeFromHistory(cep);
  }
});

clearHistoryButton.addEventListener('click', () => {
  history = [];
  saveHistory();
  renderHistory();
  setStatus('Histórico apagado.', 'success');
});

clearFormButton.addEventListener('click', () => {
  cepInput.value = '';
  resultContainer.innerHTML = '';
  setStatus('Formulário limpo.');
  cepInput.focus();
});

themeButton.addEventListener('click', toggleTheme);

menuButton.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.nav a').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav a').forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
    mainNav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

applyTheme();
renderHistory();
initLazyImages();
