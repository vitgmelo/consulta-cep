# ConsultaCEP Inteligente

Projeto acadêmico de Desenvolvimento Front-End que integra HTML5, CSS3 e JavaScript em uma página dinâmica para consulta de endereços por CEP.

## Como executar

1. Abra a pasta do projeto em um editor, como VS Code.
2. Execute a página por um servidor local. Opções:
   - Extensão Live Server no VS Code; ou
   - Terminal na pasta do projeto: `python -m http.server 8000` e acesso em `http://localhost:8000`.
3. Digite um CEP válido, por exemplo `01001-000`, e clique em **Consultar**.

## Requisitos atendidos

- Manipulação do DOM: criação dinâmica dos cards de resultado e histórico, remoção de itens, troca de tema, mensagens de status e menu responsivo.
- Consumo de API: integração com a API ViaCEP por meio de `fetch`.
- Tratamento de erros: validação de CEP, erro de CEP inexistente e falha de comunicação com a API.
- Persistência de dados: histórico de consultas e preferência de tema salvos no Local Storage.
- Otimização: CSS/JS minificados, carregamento do script com `defer`, imagens WebP otimizadas e lazy loading com IntersectionObserver.

## Estrutura

```text
consulta-cep-inteligente/
├── index.html
├── css/
│   ├── styles.css
│   └── styles.min.css
├── js/
│   ├── script.js
│   └── script.min.js
├── assets/
│   ├── cep-ilustracao.webp
│   ├── historico-otimizado.webp
│   └── placeholder.svg
└── README.md
```
