<p align="center">
  <img src="../site/img/logo.png" width="120" height="120" alt="Logotipo do Exilewright">
</p>

<h1 align="center">Exilewright</h1>

<p align="center">
  <b>Um planejador de builds gratuito de Path of Exile 2 (PoE2), com calculadora de DPS e simulador 3D, para Windows e macOS.</b><br>
  Planeje a árvore passiva, o equipamento, as gemas e os reforços com os números do próprio jogo e depois teste a build contra os monstros do jogo. Com otimizador, verificação de preços sobre o jogo e criador de filtros de itens.
</p>

<p align="center">
  <a href="https://github.com/mrtinotano/Exilewright/releases/latest"><img src="https://img.shields.io/github/v/release/mrtinotano/Exilewright?style=flat-square&label=version&color=d8b46a" alt="Última versão"></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fmrtinotano.github.io%2FExilewright%2Fdownloads.json&style=flat-square" alt="Downloads">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-4a4a4a?style=flat-square" alt="Windows e macOS">
  <img src="https://img.shields.io/badge/languages-11-4a4a4a?style=flat-square" alt="Onze idiomas">
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/mrtinotano/Exilewright?style=flat-square&color=4a4a4a" alt="Licença MIT"></a>
  <a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Ko--fi-support%20the%20project-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white" alt="Apoie no Ko-fi"></a>
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <b>Português</b> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.th.md">ไทย</a> ·
  <a href="README.zh.md">繁體中文</a> ·
  <a href="README.tr.md">Türkçe</a>
</p>

<p align="center">
  <a href="https://mrtinotano.github.io/Exilewright/"><b>Site</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/releases"><b>Baixar</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/issues/new/choose">Relatar um erro</a> ·
  <a href="https://ko-fi.com/adriamartin">Doar</a>
</p>

<p align="center">
  <img src="../site/media/sim.webp" width="860" alt="O simulador: um grupo avança e encontra Parede de Fogo, Cometa e Nova Glacial">
</p>

## Destaques
- **Planeje uma build:** árvore passiva, ascensão, equipamento, habilidades e reforços, com os números que o jogo usa.
- **Otimize-a:** gaste seus pontos passivos, escolha reforços e encontre equipamento no site de comércio para o atributo que você quer.
- **Teste em 3D:** um simulador que coloca sua build contra os monstros do jogo, com os efeitos de habilidade do próprio jogo.
- **Ferramentas para jogar:** uma comparação de equipamento e uma verificação de preço sobre o jogo, e um criador de filtros de itens.
- **Nos onze idiomas do jogo:** English, Español, Português, Français, Deutsch, Русский, 日本語, 한국어, ไทย,
  繁體中文 e Türkçe, com os termos do próprio jogo.
- **Privado:** sem conta, sem telemetria; suas builds ficam no seu computador.

Todos os números vêm dos dados do próprio jogo (veja `poe2_data/README.md`).

Projeto de fã, sem afiliação nem aprovação da Grinding Gear Games. Path of Exile, seus dados e imagens são (c)
Grinding Gear Games; a leitura dos atributos dos reforços vem do Path of Building Community (MIT). Veja `LICENSE` e `NOTICE.md`.

> **Versão inicial.** O Exilewright é uma ferramenta jovem: algumas coisas ainda não funcionam direito e alguns números
> podem estar errados. Ele está sendo melhorado o mais rápido possível. Se algo parecer errado,
> [abra uma issue](https://github.com/mrtinotano/Exilewright/issues/new/choose).

## Conteúdo
- [Instalação](#instalação)
- [O planejador](#o-planejador)
- [Importar e exportar](#importar-e-exportar)
- [Otimizador](#otimizador)
- [Criador de builds](#criador-de-builds)
- [Chat de IA](#chat-de-ia)
- [Sobre o jogo: comparação de equipamento e verificação de preço](#sobre-o-jogo-comparação-de-equipamento-e-verificação-de-preço)
- [Filtro de Itens](#filtro-de-itens)
- [Simulador](#simulador)
- [Configurações](#configurações)
- [Privacidade](#privacidade)
- [Feedback](#feedback)
- [Para desenvolvedores](#para-desenvolvedores)
- [Apoio](#apoio)

## Instalação
| Windows | macOS |
|---|---|
| [**Baixar Exilewright-setup.exe**](https://github.com/mrtinotano/Exilewright/releases) | [**Baixar Exilewright.dmg**](https://github.com/mrtinotano/Exilewright/releases) |

**Windows**
1. Baixe o **Exilewright-setup.exe** em [Releases](https://github.com/mrtinotano/Exilewright/releases/latest).
2. Execute-o. Não precisa de direitos de administrador e adiciona o Exilewright ao menu Iniciar.

O Windows pode avisar que o aplicativo não é reconhecido, porque ele não é assinado: "Mais informações" → "Executar assim mesmo".
Pelo mesmo motivo, baixe-o apenas das Releases deste repositório (os botões do [site](https://mrtinotano.github.io/Exilewright/)
baixam os mesmos arquivos de lá): uma cópia de qualquer outro lugar não pode ser distinguida da verdadeira
(veja [SECURITY.md](../SECURITY.md)).

**macOS**
1. Baixe o **Exilewright.dmg** em [Releases](https://github.com/mrtinotano/Exilewright/releases/latest).
2. Abra-o e arraste o Exilewright para Aplicativos. Ele é assinado e notarizado pela Apple.

No macOS suas builds ficam em `~/Library/Application Support/Exilewright`, e a janela sobre o jogo, a abertura
com o sistema e a importação da sua conta para o Path of Building 2 existem só no Windows.

- Abre em uma janela própria (WebView2, parte do Windows), com o tamanho e a posição da última vez.
- Suas builds e configurações ficam em `%LOCALAPPDATA%\Exilewright`.
- **Atualizações:** ao abrir, e quando a janela volta ao primeiro plano (no máximo a cada meio minuto), ele procura uma
  versão mais nova. A barra superior avisa, com um botão que baixa e instala; o aplicativo fecha e abre
  de novo sozinho.

## O planejador
**Painel do personagem** (à esquerda)
- O nível sobe com a árvore, um ponto passivo por nível. Um personagem real também tem os pontos que as missões dão, então
  digite o nível dele (uma build importada do Path of Building 2 traz o seu).
- As resistências elementais carregam a penalidade do jogo para o nível da área (nenhuma no início, -60% a partir do nível 65), tomada
  como o nível do personagem.
- **Recompensas da campanha** lista o que as missões deixam para sempre em um personagem (+100 de Espírito, resistências, as escolhas
  dos santuários...), contadas a partir do nível da área de cada uma.
- As habilidades de aura (as Purezas, Disciplina) concedem suas resistências e escudo de energia no nível da gema.

**Árvore passiva**: as árvores de classe e de ascensão, com os pontos de cada um dos dois conjuntos de armas do jogo. Passe o cursor sobre um
passivo para ver o que ele muda antes de pegá-lo; procure um pelo nome.

<p align="center"><img src="../site/media/tree.webp" width="820" alt="Procurando na árvore passiva e vendo o que um passivo adiciona"></p>

<p align="center"><img src="../site/media/items.webp" width="820" alt="Colando um item copiado no jogo e vendo o que ele adiciona"></p>

**Equipamento**: um boneco como o inventário do jogo.
- Itens copiados no jogo com Ctrl+C podem ser colados.
- Os dois conjuntos de armas (abas I e II): os atributos acompanham o conjunto em mãos, e uma arma de duas mãos aparece nas duas mãos.

<p align="center"><img src="../site/media/skills.webp" width="820" alt="Gemas de habilidade com seus reforços e os números de cada habilidade"></p>

**Habilidades**: gemas de habilidade e seus reforços, como no jogo.
- Os reforços só entram onde o jogo permite (tipos de habilidade, um de cada família, capacidade de reforço pelos atributos),
  e cada um se aplica às partes de uma gema que ele pode reforçar.
- A qualidade das gemas funciona como no jogo, incluindo as qualidades alternativas do Legionário Gemante.
- Cada gema é usada com o conjunto de armas I, II ou ambos, como o "Usado com conjunto de armas:" do jogo.
- As gemas persistentes têm uma caixa Ativada, como no jogo.
- Uma habilidade que a arma em mãos não pode usar mostra seus números com essa arma e o motivo; ela não recebe DPS.
- As habilidades que ativam outras habilidades (Clamor Ancestral, Conjurar ao Sofrer X...) ganham uma aba para cada habilidade ativada no painel de
  detalhes.

## Importar e exportar
Ambos ficam na barra superior.

- **Códigos e links do Path of Building 2:** pobb.in, poe.ninja, Maxroll e poe2db; pastebin e rentry para importar.
- **Builds salvas no Path of Building 2** no mesmo computador. Para trazer um personagem da sua conta, importe-o
  lá, salve e escolha-o em Importar.
- Uma importação lista as habilidades na ordem do painel de habilidades do jogo, com os ataques que suas armas dão (Golpe com Maça,
  a Granada de um canhão...) em seu conjunto de armas.
- **Arquivos JSON**, para mover builds entre computadores.
- **Arquivo .build para o jogo** (Exportar): salva a build para o planejador de builds do jogo (0.5+, em
  `Documents/My Games/Path of Exile 2/BuildPlanner`): árvore, ascensão e gemas com reforços. Os níveis das gemas e o equipamento
  entram como notas, já que o formato não tem campos para eles.

## Otimizador
<p align="center"><img src="../site/media/optimizer.webp" width="820" alt="O otimizador gastando os pontos passivos pelo dano de uma habilidade"></p>

Aba própria. Trabalha sobre a build na tela com um objetivo: dano ou usos por segundo de uma habilidade, robustez, vida,
escudo de energia, armadura, evasão, resistências...

- **Árvore passiva:** gasta os pontos nos passivos que mais aumentam o objetivo, a partir da árvore atual ou do
  início da classe. Encontra bons caminhos, não um melhor comprovado, e só conta o que o planejador calcula
  (as dez pedras angulares que consegue calcular por inteiro, e os efeitos condicionais enquanto suas Condições estiverem
  marcadas na aba Habilidades).
- **Gemas de reforço:** testa todos os reforços que a habilidade aceita, sozinhos e em conjunto, dentro das regras do jogo.
- **Equipamento no site de comércio:** calcula quanto vale cada modificador de um espaço, busca no site oficial de comércio e
  classifica os itens encontrados pelo que mudam na build.
  - Sem login, o site só aceita buscas simples, então o aplicativo pede os itens com o máximo de cada um dos
    melhores modificadores. A busca ponderada que o Path of Building faz abre no site com um único link.
  - Ou **Modificadores escolhidos:** o item deve ter todos os modificadores que você escolher, cada um com pelo menos o valor que você digitar. A
    aba Equipamento tem o mesmo sob um item.
  - O aplicativo respeita os limites de requisições do site, então uma busca leva alguns segundos.

## Criador de builds
<p align="center"><img src="../site/media/maker.webp" width="820" alt="O criador de builds fazendo um Duelista em torno de Hemorragia e Corte Energizado"></p>

Tem sua própria aba. Cria um personagem inteiro novo em torno das habilidades que você listar:

- **Habilidades:** uma ou várias, escritas em qualquer um dos onze idiomas. Cada habilidade que causa dano recebe seus
  próprios suportes; a árvore de passivas e o equipamento aumentam o dano de todas, com o mesmo peso, e a resistência do
  personagem.
- **Classe e ascendência:** escolha uma, só uma classe (ele testa cada uma das ascendências dela e fica com a melhor) ou
  deixe que as habilidades decidam.
- **O resto é calculado:** a arma com que todas as habilidades podem ser usadas e que mais dano lhes dá, a árvore de
  passivas e os pontos de ascendência, o equipamento, as joias e os bônus de Espírito. Se a
  mana de uma habilidade não dura, a build avisa.
- **Testada no Simulador:** a build limpa ali um mapa de monstros com o seu chefe. O que o teste mostra (quanto tempo se passa
  andando, quais afecções seus golpes realmente mantêm) volta para a árvore e o equipamento, e entra o suporte, o bônus ou a
  segunda habilidade que o limpe mais rápido sem morrer mais.
- **Surpreenda-me!** faz o mesmo em torno de uma habilidade aleatória, com a classe que combina com ela.
- **Explica a build:** como se joga (as habilidades, os efeitos persistentes, como se mover, o dano e os números) e o
  porquê de cada escolha: as armas comparadas, cada ascensão testada, as passivas que mais contribuem, cada reforço
  pelo que acrescenta. Aparece ao criá-la e fica nas notas da build.
- Leva alguns minutos, mais com várias habilidades (uns dez para duas). O resultado é uma build nova, salva e aberta: a
  que você tinha não muda.

## Chat de IA
<p align="center"><img src="../site/media/chat.webp" width="820" alt="O Claude Code preenchendo os dois encaixes livres de Espeto com os reforços que mais dano lhe somam"></p>

Tem sua própria aba, para conversar sobre a build aberta com a IA que você escolher. A cada mensagem ela recebe a
build como o planejador a descreve: classe e ascendência, passivas, habilidades e suportes, o equipamento com seus
modificadores e os números do planejador.

- **Neste computador:** um servidor de modelos seu, Ollama ou LM Studio. Nada sai do computador.
- **Com uma chave de API:** Claude (Anthropic), ChatGPT (OpenAI) ou Gemini (Google). O provedor cobra da sua chave; a
  chave fica guardada só neste computador e só é enviada a esse provedor.
- **Com a sua assinatura:** Claude Code (Claude Pro / Max / Ultra) ou Codex (ChatGPT Plus / Pro), o programa do próprio
  provedor, que você instala e no qual entra em um terminal. O app só repassa suas mensagens: o Claude Code roda com
  todas as ferramentas desativadas e o Codex no seu ambiente isolado somente leitura, em uma pasta vazia.
- **Muda a build quando você pede:** passivas com o caminho a partir do que você tem, classe e ascendência,
  habilidades e suportes, equipamento pelo nome ou pelo texto do jogo. Cada mudança é verificada como os seus próprios
  cliques, e cada rodada de mudanças é um passo de Desfazer (Ctrl+Z).
- **Cria itens e compara:** um item raro ou mágico com os modificadores que a base pode ter, no melhor valor; para
  escolher, testa uma mudança e lê os números do planejador depois.
- **O que gasta:** cada resposta mostra seus tokens; com chave de API, quanto custou aproximadamente pelo preço de
  tabela do provedor; com a sua assinatura, quanto dos limites do plano já foi usado e quando eles renovam. **Parar**
  interrompe uma resposta no meio.
- **Histórico:** cada conversa fica guardada neste computador, para abri-la de novo e continuá-la, ou apagá-la quando
  não quiser mais.
- O que a IA sabe do jogo vem do próprio treinamento e pode estar desatualizado; os números da build vêm do planejador.

**Como conectar** ([passo a passo no site](https://mrtinotano.github.io/Exilewright/pt/#ai-chat)):
1. **Neste computador:** instale o Ollama ou o LM Studio, baixe um modelo e deixe-o aberto (no LM Studio, inicie também
   o servidor local). Escolha-o em **Conexão** e depois o modelo.
2. **Com uma chave de API:** crie uma chave na Anthropic, na OpenAI ou no Google AI Studio. Escolha esse provedor em
   **Conexão**, cole a chave e clique em **Salvar chave**.
3. **Com a sua assinatura:** instale o Claude Code ou o Codex, execute `claude` ou `codex` uma vez em um terminal e
   entre. Reinicie o Exilewright e escolha-o em **Conexão**.

## Sobre o jogo: comparação de equipamento e verificação de preço
Ambos são ativados em Configurações e funcionam com o jogo em tela cheia em janela (nada é desenhado sobre a tela cheia
exclusiva). O resultado aparece em uma janela pequena ao lado do ponteiro.

**Comparação de equipamento**: um item é melhor do que o que o personagem veste?
- Segure o ponteiro sobre um item no jogo (um no chão, no inventário ou no baú, ou de um mercador) e pressione
  Ctrl+C. O aplicativo coloca o item na build em todos os espaços em que ele cabe e calcula a build com e sem ele.
- O planejador não consegue ler o que o personagem veste, então parte do equipamento da build; o primeiro item copiado
  para um espaço vazio é tomado como o que está sendo usado. Ou compare com o Equipamento da própria build.
- Sem uma habilidade na build, só as defesas e o dano da própria arma são avaliados. Os modificadores que o planejador não
  calcula aparecem listados como não contados.

<p align="center"><img src="../site/media/compare.png" width="440" alt="A janela de comparação: um elmo contra o que o personagem usa"></p>

**Verificação de preço**: segure o ponteiro sobre um item e pressione o atalho (Ctrl+D, a menos que você o mude).
- O aplicativo envia ao jogo um Ctrl+C e busca no site oficial de comércio itens parecidos com o seu, como o Exiled Exchange 2
  faz: o mesmo único, o mesmo tipo de arma ou armadura, ou a mesma base, com seus modificadores e seu dano ou
  defesas, cada um no máximo 10% abaixo do seu (Configurações: "Números até % abaixo").
- Lista o que pedem os 5 mais baratos (um anúncio por vendedor) e um botão que abre a mesma busca no site.
- **Moedas e itens empilháveis** (runas, essências, presságios, fragmentos...) são avaliados pela Casa de Câmbio do jogo
  ([poe2scout](https://poe2scout.com)) e pela troca em massa do site de comércio, com o valor da sua pilha.
- **Itens não identificados, gemas de habilidade e Pedras-guia** são avaliados contra itens parecidos (base e nível do item; nível e
  qualidade; nível e o que a Pedra-guia dá).
- **Busca exaustiva** (Configurações): quando nada é encontrado, ele reduz sozinho o mínimo de cada linha, ou deixa uma linha
  de fora, para achar os anúncios mais próximos.

<p align="center"><img src="../site/media/price.png" width="478" alt="A janela de verificação de preço: por quanto um item único está anunciado no site de comércio"></p>

**Com um controle**: escolha o item com o controle, deixe o ponteiro do mouse sobre nenhum item e pressione Ctrl+C ou o
atalho no teclado. A janela então aparece no meio superior da tela.

**Feito para seguir as regras da GGG**: um toque de tecla, um item. O aplicativo nunca lê a memória nem a tela do jogo e nunca move
o mouse, como pedem as [regras da GGG para ferramentas](https://www.pathofexile.com/developer/docs), então não há varredura do
inventário inteiro.

## Filtro de Itens
<p align="center"><img src="../site/media/filter.webp" width="820" alt="Criando uma regra de filtro de itens"></p>

Aba própria. Monte um filtro regra por regra:
- **O que ele captura:** classes de item e bases dos dados do jogo, raridade, nível do item e da área, qualidade, tamanho da pilha,
  nível da Pedra-guia.
- **Como aparece:** texto, cores de borda e de fundo, tamanho do texto, som de queda, feixe de luz, ícone no minimapa.

Salve-o direto em `Documents/My Games/Path of Exile 2` ou baixe-o. No jogo: Opções → Jogo → Filtro de Itens.

## Simulador
Aba própria: as habilidades da sua build contra os monstros do jogo em uma sala 3D.

<p align="center"><img src="../site/media/sim2.webp" width="820" alt="Habilidades atingindo monstros no simulador"></p>

### A tela
Organizada como a do jogo: o orbe de vida e escudo de energia, mana, Espírito e Fúria, seus bônus e afecções com os
ícones do jogo, e a barra de habilidades no meio. As informações de uma habilidade aparecem com o cursor sobre ela; as teclas ficam atrás do
botão **?**.

Enquanto está aberto, o painel lateral mostra só o que muda enquanto você joga (resistências, velocidade, dano sofrido, recuperação,
dano ao longo do tempo...), em verde quando sobe e em vermelho quando desce, e abaixo dele o dano por segundo de cada habilidade como está agora.

Botões na cena:
- **Inimigos**: o monstro a colocar, seu nível, o mapa e uma caixa que os mantém parados como bonecos de treino.
- **≡**: um registro de combate dos últimos golpes, mortes e dano sofrido, com o total de cada habilidade.
- **Pausar**: o tempo, os inimigos e os atributos ficam parados.

### Controles
Escolhidos em Configurações, como os dois esquemas do jogo:

| | Clicar para mover | W A S D |
|---|---|---|
| Movimento | Clique (Mover fica no clique esquerdo no início) | W A S D |
| Barra de habilidades | Botão esquerdo, do meio e direito do mouse, Q W E R T | Botões do mouse, Q E R T F |

- Cada espaço tem a habilidade que você colocou nele ao clicar.
- **Ctrl+clique** coloca um inimigo, **Alt+arrastar** gira a câmera.
- Os frascos de vida e de mana ficam em **1** e **2**, e a troca de conjunto de armas usa a tecla do jogo.
- **Controle:** o analógico esquerdo move, o direito mira (senão o inimigo mais próximo é o alvo), A X Y RB RT LB LT
  e o clique do analógico direito usam a barra, B rola e o direcional bebe os frascos. O jogo guarda as configurações do controle
  no próprio programa, então este esquema é do próprio simulador.

### Inimigos e mapas
- Os inimigos são os monstros do jogo com seu próprio nível, vida, defesas e velocidade. Eles vão até você quando você está dentro do
  alcance de agressão deles ou os atinge, e atacam quando você está ao alcance.
- **Mapa:** cole uma Pedra-guia do jogo (Ctrl+C nela, em qualquer idioma do jogo) ou escolha o nível e os
  modificadores à mão. O nível define o nível dos monstros; os modificadores dos monstros valem para todo inimigo e os dos
  jogadores para o seu personagem. O chão Incendiado, Congelado e Eletrificado é uma mancha na sala que faz isso com você.
- Não simulado: as recompensas de um mapa e as maldições que uma área lança de tempos em tempos sobre os jogadores (seus valores não estão nas
  tabelas do jogo).

### Seu personagem
- **Habilidades:** as usadas à mão vão na barra. As persistentes (auras, arautos, bônus, lacaios reservados, Conjurar ao Sofrer X)
  ficam ativas enquanto seu Espírito as cobre, na ordem da build, e uma habilidade em uma gema meta é usada por ela.
- **Mover-se enquanto usa uma habilidade:** uma habilidade que o prende faz isso durante todo o tempo de uso; uma que não prende reduz sua velocidade pela
  penalidade dela.
- **Mana e Fúria:** cada uso custa sua mana como o Path of Building 2 calcula, e a mana se regenera na
  taxa da build. A Fúria é obtida como a build diz, aumenta o dano de ataque e se perde após 4 s sem ganhar nenhuma.
- **Frascos e patuás:** um gole gasta suas cargas e recupera ao longo do seu tempo, e as mortes as reabastecem conforme a
  raridade do monstro. Os patuás são usados sozinhos quando sua condição ocorre (congelado, incendiado, atordoado...).
- **O que atinge você:** os golpes dos monstros trazem as afecções do jogo (incêndio, eletrificação, esfriamento, congelamento, atordoamento total, sangramento, envenenamento)
  contra seus limites, esquiva e reduções. Sua armadura, evasão, deflexão, bloqueio e resistências contam.

### Seus golpes
- Os golpes causam o dano da própria habilidade após as defesas do monstro: armadura, evasão, resistências e penetração.
- **Afecções e estados** seguem as regras do jogo e os limites de cada monstro: eletrificação, incêndio, esfriamento, congelamento, atordoamento,
  sangramento, envenenamento, Armadura Quebrada, Eletrocussão, Aprisionamento, Mutilação, Cegueira, Tolhimento, Exposição...
- **Maldições e marcas** aplicam os efeitos da gema (menos em monstros mais raros).
- **As condições contam:** os bônus da árvore e do equipamento contra um inimigo em certo estado (congelado, com vida cheia, raro...) e
  enquanto você está em um (matou recentemente, com vida baixa, cercado...).

### Habilidades com mecânicas próprias
Cada habilidade segue os números da própria gema: encadeamentos, projéteis, detonações, atrasos de maldição, durações, tempos de recarga, cargas. Muitas
também têm mecânicas próprias, por exemplo:
- **Totens e lacaios:** o monstro do jogo que cada gema ergue, em seu nível, com seu próprio ataque ou feitiço, vida e
  seus modificadores de lacaio. Os inimigos mais perto de um deles do que de você o atacam.
- **Bônus no chão:** Estandartes, Signos, Chão Consagrado, Fluxos Energéticos.
- **Energia e ativações:** Conjurar ao Sofrer X e as Invocações ganham energia pelo Poder do inimigo e ativam seu feitiço.
- **Terreno e o que fica para trás:** Cristais de Gelo, Redemoinhos e Tufões, Chão de Estacas, Fendas, as lanças do Mar de Lanças,
  Jaula Óssea, as pústulas de Crescimento Tóxico, núcleos de cadáver.
- **Consumir um estado ou uma carga:** Devastação Elemental, Feitiço Explosivo, Tiro de Precisão, Esmaga-ossos, Drenar Afecções, as Fúrias.
- **Explosões na morte ou na detonação:** Detonar Morto, Detonar os Vivos, Arauto Sangrento, Medo Devastador, Repulsão.

Quando os dados do jogo deixam um valor de fora (um tempo, uma contagem), o código diz isso em um comentário `note:`. Um número que
usa um valor próprio do simulador em vez do do jogo é desenhado com "~".

### As habilidades parecem as do jogo
Mais de noventa habilidades usam os efeitos, cores, tempos e formas do próprio jogo, tirados dos seus arquivos de efeitos e conferidos
com os vídeos de habilidades. As habilidades ainda não feitas usam um efeito mais simples do seu elemento.

## Configurações
Aba própria:
- O atalho da verificação de preço, a liga, os vendedores e o ±%, e a comparação de equipamento.
- As teclas do simulador.
- Geral: abrir com o Windows, só um ícone na área de notificação (sem botão na barra de tarefas) e o idioma.

## Privacidade
- Sem contas, telemetria nem análises.
- Suas builds e configurações ficam no seu computador (`%LOCALAPPDATA%\Exilewright`). O `log.txt` ali guarda o que deu errado
  da última vez que rodou e nunca sai do seu computador.
- Ele consulta o GitHub por uma versão mais nova de si mesmo e só a baixa quando você escolhe atualizar.
- Todo o resto só sai quando você pede: uma build importada ou compartilhada pelo site que você escolher (pobb.in,
  poe.ninja, Maxroll, poe2db, pastebin, rentry), o site oficial de comércio quando você avalia um item ou busca equipamento,
  e o poe2scout quando você avalia moedas ou algo empilhável.
- O chat de IA envia suas mensagens e a build aberta só para a IA que você conectar: um servidor de modelos no seu
  computador, o provedor cuja chave de API você salvou (Anthropic, OpenAI, Google; a chave fica no seu computador e só vai
  para esse provedor) ou o programa do próprio provedor em que você entrou com a sua assinatura (Claude Code, Codex).

## Feedback
Encontrou um erro, um número que não bate com o jogo ou tem uma ideia?
[Abra uma issue](https://github.com/mrtinotano/Exilewright/issues/new/choose) (há um formulário para cada caso).

O projeto não aceita pull requests: eles são fechados automaticamente, então escreva uma issue.

## Para desenvolvedores
### Executar a partir do código-fonte
- `python serve.py` serve o planejador em http://127.0.0.1:8765 para um navegador (`start.cmd`, ou
  `python serve.py open`, também o abre lá).
- `python serve.py app` o abre em uma janela própria (precisa de `pip install pywebview`).
- As builds feitas no navegador ficam no navegador: traga-as com Exportar e Importar.
- Os dados de que o aplicativo precisa (`poe2_data/available/`, imagens incluídas) estão no repositório, então ele roda logo após clonar.
- O overlay sobre o jogo precisa de um Python com tkinter; fora do Windows inicie o servidor com
  `python3 serve.py overlay`.

### Gerar a release
`packaging/build_app.py` gera `dist/Exilewright/Exilewright.exe`, um zip portátil e o instalador (`packaging/installer.iss`, que precisa do
Inno Setup 6). Precisa do Python 3.14 (python.org) e do pywebview, nas versões de `packaging/requirements.txt` (veja o início de
`packaging/build_app.py`). No macOS gera `dist/Exilewright.app` e `dist/Exilewright.dmg`, com
`packaging/requirements-mac.txt`: o workflow manual `.github/workflows/mac.yml` o compila, assina e notariza. A versão é `VERSION` em
`serve.py`: o título da janela, a verificação de atualização e o instalador a tiram de lá.

### Regenerar os dados após um patch do jogo
Precisa do Path of Exile 2 instalado.
```
cd poe2_data/_tool
npm i
node extract.mjs "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2" ..
python -I available.py
python -I uniques.py
python -I mutated.py
python images.py "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2"   # needs Pillow
python -I pob2.py
```
- Tudo vem das tabelas do próprio jogo, em seus onze idiomas: gemas com seus atributos por nível, itens, únicos,
  a árvore passiva e os monstros do simulador.
- `available.py` termina com uma autoverificação que falha se um patch renomear uma coluna de que ele precisa.
- `pob2.py` lê do Path of Building 2 as duas coisas que as tabelas não dizem: o que os atributos de cada reforço fazem com o
  cálculo (`pob2.json`) e o número do site de comércio para cada modificador de item (`trade_mods.json`).

O `AGENTS.md` descreve como o projeto está organizado e suas regras, para assistentes de programação.

## Apoio
O Exilewright é gratuito. Se ele ajuda você e você quer agradecer pelo trabalho, pode
[me pagar um café no Ko-fi](https://ko-fi.com/adriamartin). Obrigado!

<a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Pague-me um café no Ko-fi"></a>
