# Panthera Passarela

Coloque suas imagens em uma moldura com fundo em movimento e baixe em GIF.

**Powered by Mariana BS**

## Como usar

1. Abra o `index.html` com dois cliques.
2. Escolha, solte ou cole até 9 imagens.
3. Escolha a cor, o desenho do fundo e a moldura, e baixe o GIF.

## O que tem

- **Fundos em movimento:** fitas, metal líquido, ondas, espiral, aurora, relevo, velocidade e garras, em qualquer cor.
- **Várias imagens:** todas juntas ou uma por vez, com troca suave.
- **Enquadramento:** retrato 4:5, quadrado, stories 9:16 ou paisagem 16:9, com a imagem inteira, recortada ou em círculo.
- **Moldura:** metálica, branca ou nenhuma. Um PNG transparente sem moldura flutua sobre o fundo.
- **Frase** opcional e download também em imagem parada.

## Privacidade

As imagens são abertas no seu navegador. A página não tem servidor, rastreio nem chamada externa.

## Limites

- De um GIF enviado, só entra o primeiro quadro.
- O GIF aceita 256 cores por quadro, então fotos com muitos tons perdem um pouco de qualidade.

## Desenvolvimento

`npm run servir` abre em `http://localhost:8138` e `npm run teste` roda os testes. Precisa do Node 22 ou mais novo. Não há dependências para instalar.

Os fundos e o gerador de GIF vieram do [Panthera LinkedIn](https://github.com/marianabsctba/Panthera_LinkedIn). Fontes Inter e Mr De Haviland sob a licença OFL, na pasta `fontes`.
