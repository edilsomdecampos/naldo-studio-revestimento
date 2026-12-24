# Naldo Studio de Revestimento (@joseaivonaldo)

Site oficial isolado para execução local no Windows 11, sem dependências obrigatórias de build ou pacotes globais.

## Estrutura do projeto

- `index.html` — página principal completa (Hero controlado pelo scroll, Precisão `01.0 mm`, Comparador interativo, Método em 4 etapas, Serviços, Orçamento Guiado em 5 passos, Base São Bento / Google Maps e rodapé).
- `estilo.css` — sistema visual minimalista com tokens centralizados e responsividade completa.
- `app.js` — motor de scroll cinematográfico suave para `./public/video-obra.mp4`, comparador interativo "Antes e precisão" e gerador de briefing para WhatsApp.
- `config.js` — dados oficiais de marca, contatos, mapa e calibração de tempos do vídeo.
- `brief.json` — registro do briefing do projeto.
- `public/video-obra.mp4` — vídeo local da abertura cinematográfica e das cenas reais do comparador.

## Como abrir no Windows 11

### Opção 1 · Direto no navegador
Clique duas vezes em `index.html` para abrir no Microsoft Edge ou Google Chrome.

### Opção 2 · Servidor local (recomendado para melhor cache de vídeo)
No terminal dentro desta pasta (`C:\Users\edils\Documents\naldo-studio-revestimento`), execute um dos comandos abaixo:

```powershell
python -m http.server 4173
```

ou, se tiver Node.js instalado:

```powershell
npx serve -l 4173
```

Depois abra `http://localhost:4173`.
