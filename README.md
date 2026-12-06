# MedFamily

MedFamily é um protótipo de aplicativo para apoiar idosos e seus familiares no
acompanhamento de medicamentos e cuidados diários. A interface oferece fluxos
para os perfis de idoso e cuidador, com cronograma de doses, cadastro de
medicamentos, controle de estoque e tarefas da família.

O protótipo é voltado a demonstrações e entrevistas com usuários. As alterações
de medicamentos, doses, estoque e tarefas ficam salvas no armazenamento local
(`localStorage`) do navegador. Não há servidor ou banco de dados; os dados não
são sincronizados entre dispositivos.

## Requisitos

- Node.js e npm

## Executar localmente

No terminal, a partir da pasta do projeto:

```bash
npm install
npm run dev
```

Abra o endereço apresentado pelo Vite no terminal. Normalmente é:

http://localhost:5173/

Para encerrar o servidor de desenvolvimento, pressione `Ctrl+C` no terminal.

## Usar o protótipo

Na tela inicial, escolha **Sou idoso** ou **Sou cuidador** para entrar no fluxo
correspondente. As telas seguem o arquivo do Figma (páginas *Idoso* e
*Cuidador*), e as duas visões compartilham os mesmos dados.

- **Idoso:** começa no alarme das 8:00. Em **Começar**, os remédios são tomados
  um a um. Em **Hoje**, é possível ver os horários do dia, abrir cada remédio e
  tomar doses atrasadas depois de falar com um cuidador. Toque no dia 16 para
  ver o dia anterior.
- **Cuidador:** escolha ou adicione um idoso. No perfil, gerencie o cronograma
  (adicionar, editar ou apagar horários), os remédios, o estoque, as tarefas e
  os cuidadores. Concluir uma tarefa de compra leva à atualização do estoque de
  cada remédio comprado.

O cenário do protótipo é sábado, 17 de outubro, às 20:00. O botão **Trocar
perfil**, no canto da tela, volta à escolha entre idoso e cuidador.

O app é um PWA: no celular, use **Adicionar à tela inicial** (Safari) ou
**Instalar app** (Chrome) para abri-lo em tela cheia. Depois do primeiro
acesso, ele também funciona sem internet. O service worker só é ativado no
build de produção (`npm run build`), não no `npm run dev`.

Para apagar os dados salvos e começar novamente, use **Restaurar dados de
exemplo** na tela inicial ou limpe os dados do site no navegador.

## Verificações

```bash
npm run build
npm run lint
```
