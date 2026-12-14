# Festivite

Aplicação web para criação de convites digitais personalizados, desenvolvida com HTML5, CSS3 e JavaScript puro.

## Funcionalidades

- Formulário com dados do evento e do organizador.
- Seleção de cores e temas ilustrados.
- Validação de campos obrigatórios e aceite de autorização.
- Upload de imagem PNG, JPG ou WebP, limitado a 5 MB.
- Área de upload com suporte a arrastar e soltar.
- Pré-visualização do convite no navegador.
- Download do convite como arquivo HTML independente.
- Compartilhamento pela API nativa do navegador ou cópia do resumo.
- Layout responsivo, foco visível e mensagens acessíveis.

## Tecnologias

- HTML5 semântico
- CSS3 (Grid, Flexbox, variáveis e media queries)
- JavaScript ES6+

## Estrutura

```text
.
├── assets/images/       # Logotipo, capa e ilustrações dos temas
├── scripts/script.js   # Validação, upload, prévia e exportação
├── styles/style.css    # Identidade visual e responsividade
└── index.html          # Estrutura da aplicação
```

## Como executar

1. Clone o repositório.
2. Abra a pasta no Visual Studio Code.
3. Execute `index.html` com uma extensão de servidor local, como Live Server.

Não há dependências npm, build ou variáveis de ambiente.

## Como usar

1. Preencha os dados obrigatórios do evento e do contato.
2. Escolha uma cor e um tema.
3. Opcionalmente, envie uma imagem.
4. Aceite a confirmação e clique em **Gerar convite**.
5. Confira a prévia e baixe o HTML ou compartilhe o resumo.

## Privacidade e limitações

- O processamento ocorre no navegador; não há backend nem banco de dados.
- Os dados não são enviados a um servidor pelo projeto.
- O arquivo baixado incorpora a imagem como Data URL, se houver.
- O compartilhamento depende do suporte do navegador a `navigator.share` ou à área de transferência.
- Hospedagem pública do convite e envio automatizado por e-mail ou WhatsApp não estão incluídos.

## Manutenção

Os comportamentos estão centralizados em `scripts/script.js`. As variáveis de identidade visual ficam no início de `styles/style.css`; imagens e ilustrações ficam em `assets/images/`.

## Licença

Este repositório não declara uma licença de redistribuição. Consulte o proprietário antes de reutilizar os arquivos.
