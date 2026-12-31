<p align="center">
  <img src="../site/img/logo.png" width="120" height="120" alt="Logotipo de Exilewright">
</p>

<h1 align="center">Exilewright</h1>

<p align="center">
  <b>Un planificador de builds gratuito de Path of Exile 2 (PoE2), con calculadora de DPS y simulador 3D, para Windows y macOS.</b><br>
  Planifica el árbol de pasivas, el equipo, las gemas y los soportes con los números del propio juego y luego prueba la build contra los monstruos del juego. Con optimizador, comprobación de precios sobre el juego y creador de filtros de objetos.
</p>

<p align="center">
  <a href="https://github.com/mrtinotano/Exilewright/releases/latest"><img src="https://img.shields.io/github/v/release/mrtinotano/Exilewright?style=flat-square&label=version&color=d8b46a" alt="Última versión"></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fmrtinotano.github.io%2FExilewright%2Fdownloads.json&style=flat-square" alt="Descargas">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-4a4a4a?style=flat-square" alt="Windows y macOS">
  <img src="https://img.shields.io/badge/languages-11-4a4a4a?style=flat-square" alt="Once idiomas">
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/mrtinotano/Exilewright?style=flat-square&color=4a4a4a" alt="Licencia MIT"></a>
  <a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Ko--fi-support%20the%20project-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white" alt="Apoya en Ko-fi"></a>
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <b>Español</b> ·
  <a href="README.pt.md">Português</a> ·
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
  <a href="https://mrtinotano.github.io/Exilewright/"><b>Sitio web</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/releases"><b>Descargar</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/issues/new/choose">Informar de un error</a> ·
  <a href="https://ko-fi.com/adriamartin">Donar</a>
</p>

<p align="center">
  <img src="../site/media/sim.webp" width="860" alt="El simulador: una manada carga contra ti y se topa con Muro de fuego, Cometa y Nova de hielo">
</p>

## Destacados
- **Planifica una build:** árbol de pasivas, ascendencia, equipo, habilidades y soportes, con los números que usa el juego.
- **Optimízala:** reparte tus puntos de pasivas, elige soportes y busca equipo en la web de comercio según el atributo que quieras.
- **Pruébala en 3D:** un simulador que enfrenta tu build a los monstruos del juego, con los efectos de habilidad del propio juego.
- **Herramientas para jugar:** un comparador de equipo y una comprobación de precios sobre el juego, y un creador de filtros de objetos.
- **En los once idiomas del juego:** English, Español, Português, Français, Deutsch, Русский, 日本語, 한국어, ไทย,
  繁體中文 y Türkçe, con los términos del propio juego.
- **Privado:** sin cuenta ni telemetría; tus builds se quedan en tu ordenador.

Cada número sale de los datos del propio juego (consulta `poe2_data/README.md`).

Hecho por un fan, sin afiliación ni respaldo de Grinding Gear Games. Path of Exile, sus datos e imágenes son (c)
Grinding Gear Games; la lectura de los atributos de los soportes procede de Path of Building Community (MIT). Consulta `LICENSE` y `NOTICE.md`.

> **Versión temprana.** Exilewright es una herramienta joven: algunas cosas aún no funcionan del todo bien y puede que
> algunos números no sean exactos. Se está mejorando lo más rápido posible. Si algo te parece mal,
> [abre una incidencia](https://github.com/mrtinotano/Exilewright/issues/new/choose).

## Contenido
- [Instalación](#instalación)
- [El planificador](#el-planificador)
- [Importar y exportar](#importar-y-exportar)
- [Optimizador](#optimizador)
- [Creador de builds](#creador-de-builds)
- [Chat de IA](#chat-de-ia)
- [Sobre el juego: comparador de equipo y comprobación de precios](#sobre-el-juego-comparador-de-equipo-y-comprobación-de-precios)
- [Filtro de objetos](#filtro-de-objetos)
- [Simulador](#simulador)
- [Ajustes](#ajustes)
- [Privacidad](#privacidad)
- [Comentarios](#comentarios)
- [Para desarrolladores](#para-desarrolladores)
- [Apoyo](#apoyo)

## Instalación
| Windows | macOS |
|---|---|
| [**Descargar Exilewright-setup.exe**](https://github.com/mrtinotano/Exilewright/releases) | [**Descargar Exilewright.dmg**](https://github.com/mrtinotano/Exilewright/releases) |

**Windows**
1. Descarga **Exilewright-setup.exe** desde [Releases](https://github.com/mrtinotano/Exilewright/releases/latest).
2. Ejecútalo. No necesita permisos de administrador y añade Exilewright al menú Inicio.

Windows puede avisar de que no reconoce la aplicación, porque no está firmada: "Más información" → "Ejecutar de todas formas".
Por la misma razón, descárgala solo desde las Releases de este repositorio (los botones del [sitio web](https://mrtinotano.github.io/Exilewright/)
descargan de ahí los mismos archivos): una copia de cualquier otro sitio no se distingue de la original
(consulta [SECURITY.md](../SECURITY.md)).

**macOS**
1. Descarga **Exilewright.dmg** desde [Releases](https://github.com/mrtinotano/Exilewright/releases/latest).
2. Ábrelo y arrastra Exilewright a Aplicaciones. Está firmada y notarizada por Apple.

En macOS tus builds se guardan en `~/Library/Application Support/Exilewright`, y la ventana sobre el juego, el inicio
con el sistema y la importación desde Path of Building 2 de tu cuenta solo existen en Windows.

- Se abre en su propia ventana (WebView2, parte de Windows), con el tamaño y la posición que tuvo la última vez.
- Tus builds y ajustes se guardan en `%LOCALAPPDATA%\Exilewright`.
- **Actualizaciones:** al abrirse, y cuando su ventana vuelve a primer plano (como máximo cada medio minuto), busca una
  versión más reciente. La barra superior lo avisa, con un botón que la descarga y la instala; la aplicación se cierra
  y vuelve a abrirse sola.

## El planificador
**Panel del personaje** (a la izquierda)
- El nivel sube con el árbol, un punto de pasiva por nivel. Un personaje real también tiene los puntos que dan las misiones, así que
  escribe su nivel (una build importada de Path of Building 2 trae el suyo).
- Las resistencias elementales llevan la penalización del juego por el nivel de la zona (ninguna al principio, -60% desde el nivel 65), que se toma como
  el nivel del personaje.
- **Recompensas de la campaña** enumera lo que las misiones dejan para siempre en un personaje (+100 de Espíritu, resistencias, las
  elecciones de los santuarios...), contado desde el nivel de la zona de cada una.
- Las habilidades de aura (las Purezas, Disciplina) dan sus resistencias y su escudo de energía según el nivel de su gema.

**Árbol de pasivas**: los árboles de la clase y de la ascendencia, con los puntos de cada uno de los dos sets de armas del juego. Pasa el ratón por una
pasiva para ver qué cambia antes de tomarla; búscala por nombre.

<p align="center"><img src="../site/media/tree.webp" width="820" alt="Buscar en el árbol de pasivas y ver lo que añade una pasiva"></p>

<p align="center"><img src="../site/media/items.webp" width="820" alt="Pegar un objeto copiado en el juego y ver lo que añade"></p>

**Equipo**: un maniquí como el inventario del juego.
- Se pueden pegar objetos copiados en el juego con Ctrl+C.
- Los dos sets de armas (pestañas I y II): los atributos siguen al set en mano, y un arma a dos manos aparece en ambas manos.

<p align="center"><img src="../site/media/skills.webp" width="820" alt="Gemas de habilidad con sus soportes y los números de cada habilidad"></p>

**Habilidades**: gemas de habilidad y sus soportes, como en el juego.
- Los soportes solo van donde el juego lo permite (tipos de habilidad, uno de cada familia, capacidad de soporte según los atributos),
  y cada uno se aplica a las partes de una gema que puede soportar.
- La calidad de las gemas funciona como en el juego, incluidas las calidades alternativas del Legionario gemita.
- Cada gema se usa con el set de armas I, II o ambos, como el "Se usa con el set de armas:" del juego.
- Las gemas persistentes tienen una casilla Activado, como en el juego.
- Una habilidad que el arma en mano no puede usar muestra sus números con esa arma y el motivo; no tiene DPS.
- Las habilidades que activan otras habilidades (Grito ancestral, Lanzar al...) tienen una pestaña para cada habilidad activada en el panel
  de detalles.

## Importar y exportar
Ambos están en la barra superior.

- **Códigos y enlaces de Path of Building 2:** pobb.in, poe.ninja, Maxroll y poe2db; pastebin y rentry para importar.
- **Builds guardadas en Path of Building 2** en el mismo ordenador. Para traer un personaje de tu cuenta, impórtalo
  allí, guárdalo y elígelo en Importar.
- Una importación lista las habilidades en el orden del panel de habilidades del juego, con los ataques que dan tus armas (Mazazo,
  la Granada de un cañón...) en su set de armas.
- **Archivos JSON**, para mover builds entre ordenadores.
- **Archivo .build para el juego** (Exportar): guarda la build para el planificador de builds del juego (0.5+, en
  `Documents/My Games/Path of Exile 2/BuildPlanner`): árbol, ascendencia y gemas con soportes. Los niveles de las gemas y el equipo
  se añaden como notas, ya que el formato no tiene campos para ellos.

## Optimizador
<p align="center"><img src="../site/media/optimizer.webp" width="820" alt="El optimizador repartiendo los puntos de pasivas para el daño de una habilidad"></p>

Tiene su propia pestaña. Trabaja sobre la build en pantalla con un objetivo: daño o usos por segundo de una habilidad, aguante, vida,
escudo de energía, armadura, evasión, resistencias...

- **Árbol de pasivas:** reparte los puntos en las pasivas que más suben el objetivo, a partir del árbol actual o desde
  el inicio de la clase. Encuentra buenos caminos, no uno demostrablemente óptimo, y solo cuenta lo que calcula el planificador
  (las diez piedras angulares que puede calcular enteras, y los efectos condicionales mientras sus Condiciones estén marcadas
  en la pestaña Habilidades).
- **Gemas de soporte:** prueba todos los soportes que admite la habilidad, solos y juntos, dentro de las reglas del juego.
- **Equipo en la web de comercio:** calcula cuánto vale cada modificador de un hueco, busca en la web de comercio oficial y
  ordena los objetos encontrados según lo que cambian en la build.
  - Sin iniciar sesión, la web solo admite búsquedas simples, así que la aplicación pide los objetos con más de cada uno de los
    mejores modificadores. La búsqueda ponderada que hace Path of Building se abre en la web con un solo enlace.
  - O **Modificadores elegidos:** el objeto debe tener todos los modificadores que elijas, cada uno con al menos el valor que escribas. La
    pestaña Equipo tiene lo mismo bajo cada objeto.
  - La aplicación respeta los límites de peticiones de la web, así que una búsqueda tarda unos segundos.

## Creador de builds
<p align="center"><img src="../site/media/maker.webp" width="820" alt="El creador de builds haciendo un Duelista en torno a Hemorragia y Corte cargado"></p>

Tiene su propia pestaña. Crea un personaje entero nuevo en torno a las habilidades que pongas:

- **Habilidades:** una o varias, escritas en cualquiera de los once idiomas. Cada habilidad que hace daño lleva sus
  propios soportes; el árbol de pasivas y el equipo suben el daño de todas, con el mismo peso, y el aguante del personaje.
- **Clase y ascendencia:** elige una, solo una clase (prueba cada una de sus ascendencias y se queda con la mejor) o deja
  que la escojan las habilidades.
- **El resto se calcula:** el arma con la que se pueden usar todas las habilidades y que más daño les da, el árbol de
  pasivas y los puntos de ascendencia, el equipo, las joyas y los beneficios de espíritu.
  Si el maná de una habilidad no aguanta, la build lo dice.
- **Probada en el Simulador:** la build limpia allí un mapa de monstruos con su jefe. Lo que la prueba enseña (cuánto tiempo
  se va en andar, qué dolencias mantienen de verdad sus golpes) vuelve a su árbol y su equipo, y se queda con el soporte, el
  beneficio o la segunda habilidad que lo limpie más rápido sin morir más.
- **¡Sorpréndeme!** hace lo mismo en torno a una habilidad al azar, con la clase que mejor le va.
- **Explica la build:** cómo se juega (las habilidades, los efectos persistentes, cómo moverse, su daño y sus números)
  y el porqué de cada decisión: las armas comparadas, cada ascendencia probada, las pasivas que más aportan, cada
  soporte por lo que añade. Se muestra al crearla y queda en las notas de la build.
- Tarda unos minutos, más con varias habilidades (unos diez para dos). El resultado es una build nueva, guardada y
  abierta: la que tenías no cambia.

## Chat de IA
<p align="center"><img src="../site/media/chat.webp" width="820" alt="Claude Code llenando los dos huecos libres de Ensartar con los soportes que más daño le suman"></p>

Tiene su propia pestaña, para hablar de la build abierta con la IA que elijas. Con cada mensaje recibe la build tal
como la describe el planificador: clase y ascendencia, pasivas, habilidades y soportes, el equipo con sus modificadores
y los números del planificador.

- **En este ordenador:** un servidor de modelos tuyo, Ollama o LM Studio. Nada sale del ordenador.
- **Con una clave de API:** Claude (Anthropic), ChatGPT (OpenAI) o Gemini (Google). El proveedor cobra a tu clave; la
  clave se guarda solo en este ordenador y solo se envía a ese proveedor.
- **Con tu suscripción:** Claude Code (Claude Pro / Max / Ultra) o Codex (ChatGPT Plus / Pro), el programa propio del proveedor,
  que instalas tú y en el que inicias sesión en una terminal. La app solo le pasa tus mensajes: Claude Code funciona con
  todas sus herramientas desactivadas y Codex en su entorno aislado de solo lectura, en una carpeta vacía.
- **Cambia la build si se lo pides:** pasivas con su camino desde lo que tienes, clase y ascendencia, habilidades y
  soportes, equipo por su nombre o por su texto del juego. Cada cambio se comprueba como tus propios clics, y cada
  ronda de cambios es un paso de Deshacer (Ctrl+Z).
- **Fabrica objetos y compara:** un objeto raro o mágico con los modificadores que puede tener su base, en su mejor
  valor; para elegir, prueba un cambio y lee los números del planificador después.
- **Lo que gasta:** cada respuesta muestra sus tokens; con clave de API, lo que costó aproximadamente al precio de
  lista del proveedor; con tu suscripción, cuánto llevas usado de los límites del plan y cuándo se renuevan.
  **Detener** corta una respuesta a medias.
- **Historial:** cada conversación se guarda en este ordenador, para abrirla otra vez y seguirla, o borrarla cuando ya
  no te interese.
- Lo que la IA sabe del juego viene de su propio entrenamiento y puede estar desfasado; los números de la build vienen
  del planificador.

**Cómo conectarlo** ([paso a paso en la web](https://mrtinotano.github.io/Exilewright/es/#ai-chat)):
1. **En este ordenador:** instala Ollama o LM Studio, descarga un modelo y déjalo abierto (en LM Studio, inicia también
   su servidor local). Elígelo en **Conexión** y luego el modelo.
2. **Con una clave de API:** crea una clave en Anthropic, OpenAI o Google AI Studio. Elige ese proveedor en
   **Conexión**, pega la clave y pulsa **Guardar clave**.
3. **Con tu suscripción:** instala Claude Code o Codex, ejecuta `claude` o `codex` una vez en una terminal e inicia
   sesión. Reinicia Exilewright y elígelo en **Conexión**.

## Sobre el juego: comparador de equipo y comprobación de precios
Ambos se activan en Ajustes y funcionan con el juego en pantalla completa en ventana (nada se dibuja sobre la pantalla completa
exclusiva). El resultado se muestra en una ventana pequeña junto al puntero.

**Comparador de equipo**: ¿es un objeto mejor que lo que lleva el personaje?
- Mantén el puntero sobre un objeto en el juego (uno del suelo, del inventario o del alijo, o de un mercader) y pulsa
  Ctrl+C. La aplicación pone el objeto en la build en cada hueco donde cabe y calcula la build con él y sin él.
- El planificador no puede leer lo que lleva el personaje, así que parte del equipo de la build; el primer objeto copiado
  para un hueco vacío se toma como el que se lleva puesto. O compara con el Equipo de la propia build.
- Sin una habilidad en la build, solo se juzgan las defensas y el daño propio del arma. Los modificadores que el planificador no
  calcula se enumeran como no contados.

<p align="center"><img src="../site/media/compare.png" width="440" alt="La ventana del comparador: un casco frente al que lleva el personaje"></p>

**Comprobación de precios**: mantén el puntero sobre un objeto y pulsa el atajo (Ctrl+D salvo que lo cambies).
- La aplicación envía al juego un Ctrl+C y busca en la web de comercio oficial objetos como el tuyo, igual que Exiled Exchange 2:
  el mismo único, el mismo tipo de arma o armadura, o la misma base, con sus modificadores y su daño o
  defensas, cada uno como mucho un 10% por debajo del tuyo (Ajustes: "Números hasta un % por debajo").
- Enumera lo que piden los 5 más baratos (un anuncio por vendedor) y un botón que abre la misma búsqueda en la web.
- **La moneda y lo que se apila** (runas, esencias, presagios, fragmentos...) se valora con el Intercambio de objetos del juego
  ([poe2scout](https://poe2scout.com)) y el intercambio al por mayor de la web de comercio, con lo que vale tu pila.
- **Los objetos sin identificar, las gemas de habilidad y las piedras guía** se valoran frente a otros como ellos (base y nivel de objeto; nivel y
  calidad; grado y lo que da la piedra guía).
- **Búsqueda exhaustiva** (Ajustes): cuando no se encuentra nada, baja por sí sola el mínimo de cada línea, o deja una línea
  fuera, para encontrar los anuncios más cercanos.

<p align="center"><img src="../site/media/price.png" width="478" alt="La ventana de comprobación de precios: por cuánto se ofrece un objeto único en la web de comercio"></p>

**Con mando**: elige el objeto con el mando, deja el puntero del ratón sobre ningún objeto y pulsa Ctrl+C o el
atajo en el teclado. La ventana se muestra entonces en el centro de la parte superior de la pantalla.

**Hecho para seguir las reglas de GGG**: una pulsación de tecla, un objeto. La aplicación nunca lee la memoria ni la pantalla del juego y nunca mueve
el ratón, como piden las [reglas de GGG para herramientas](https://www.pathofexile.com/developer/docs), así que no hay un escaneo de
todo el inventario.

## Filtro de objetos
<p align="center"><img src="../site/media/filter.webp" width="820" alt="Creando una regla de filtro de objetos"></p>

Tiene su propia pestaña. Crea un filtro regla a regla:
- **Qué captura:** clases y bases de objeto según los datos del juego, rareza, nivel de objeto y de zona, calidad, tamaño de la pila,
  grado de la piedra guía.
- **Cómo se muestra:** texto, colores del borde y del fondo, tamaño del texto, sonido al caer, haz de luz, icono del minimapa.

Guárdalo directamente en `Documents/My Games/Path of Exile 2`, o descárgalo. En el juego: Opciones → Juego → Filtro de objetos.

## Simulador
Tiene su propia pestaña: las habilidades de tu build contra los monstruos del juego en una sala 3D.

<p align="center"><img src="../site/media/sim2.webp" width="820" alt="Habilidades golpeando a monstruos en el simulador"></p>

### La pantalla
Dispuesta como la del juego: el orbe de vida y escudo de energía, el maná, el Espíritu y la Furia, tus bonificaciones y estados alterados con
los iconos del juego, y la barra de habilidades en el centro. La información de una habilidad aparece al pasar el cursor por encima; las teclas están tras el
botón **?**.

Mientras está abierto, el panel lateral muestra solo lo que cambia mientras juegas (resistencias, velocidad, daño recibido, recuperación,
daño en el tiempo...), en verde si sube y en rojo si baja, y debajo el daño por segundo de cada habilidad tal como está ahora.

Botones en la escena:
- **Enemigos**: el monstruo que colocar, su nivel, el mapa, y una casilla que los mantiene quietos como maniquíes.
- **≡**: un registro de combate con los últimos golpes, muertes y daño recibido, con el total de cada habilidad.
- **Pausar**: el tiempo, los enemigos y los atributos se detienen.

### Controles
Se eligen en Ajustes, como las dos disposiciones del juego:

| | Clic para mover | W A S D |
|---|---|---|
| Movimiento | Clic (al principio, Mover está en el clic izquierdo) | W A S D |
| Barra de habilidades | Botón izquierdo, central y derecho del ratón, Q W E R T | Botones del ratón, Q E R T F |

- Cada hueco tiene la habilidad que le pongas haciendo clic en él.
- **Ctrl+clic** coloca un enemigo, **Alt+arrastrar** gira la cámara.
- Los frascos de vida y de maná están en **1** y **2**, y cambiar de set de armas usa la tecla del juego.
- **Mando:** el stick izquierdo mueve, el derecho apunta (si no, el objetivo es el enemigo más cercano), A X Y RB RT LB LT
  y el clic del stick derecho usan la barra, B esquiva rodando y la cruceta bebe los frascos. El juego guarda las asignaciones de su mando
  en su programa, así que esta disposición es propia del simulador.

### Enemigos y mapas
- Los enemigos son los monstruos del juego, con su propio nivel, vida, defensas y velocidad. Van a por ti en cuanto estás dentro de
  su rango de agresión o los golpeas, y atacan cuando estás a su alcance.
- **Mapa:** pega una piedra guía del juego (Ctrl+C sobre ella, en cualquiera de los idiomas del juego) o elige su grado y
  sus modificadores a mano. El grado fija el nivel de los monstruos; los modificadores de los monstruos están en todos los enemigos y los de los
  jugadores en tu personaje. Su suelo quemado, escarchado y electrificado es una zona de la sala que te lo aplica.
- No se simula: las recompensas de un mapa ni las maldiciones que una zona lanza de vez en cuando sobre los jugadores (sus valores no están en
  las tablas del juego).

### Tu personaje
- **Habilidades:** las que se usan a mano van en la barra. Las persistentes (auras, heraldos, bonificaciones, esbirros reservados, Lanzar al...)
  están activas mientras tu Espíritu las cubre, en el orden de la build, y una habilidad dentro de una gema meta la usa esta.
- **Moverse mientras usas una habilidad:** una habilidad que te inmoviliza lo hace durante todo su tiempo de uso; una que no lo hace te ralentiza con
  su propia penalización.
- **Maná y Furia:** cada uso cuesta su maná como lo calcula Path of Building 2, y el maná se regenera al ritmo
  de la build. La Furia se gana como indica la build, aumenta el daño de ataque y se pierde tras 4 s sin ganar nada.
- **Frascos y viales:** al beber se gastan cargas y se recupera durante su tiempo, y las muertes las rellenan según la rareza
  del monstruo. Los viales se usan solos cuando se da su condición (congelado, quemado, aturdido...).
- **Lo que te golpea:** los golpes de los monstruos traen los estados alterados del juego (quemadura, electrocución, escarchamiento, congelamiento, aturdimiento total, sangrado, veneno)
  frente a tus umbrales, evitación y reducciones. Cuentan tu armadura, evasión, desvío, bloqueo y resistencias.

### Tus golpes
- Los golpes hacen el daño propio de la habilidad tras las defensas del monstruo: armadura, evasión, resistencias y penetración.
- **Los estados alterados y los estados** siguen las reglas del juego y los umbrales de cada monstruo: electrocución, quemadura, escarchamiento, congelamiento, aturdimiento,
  sangrado, veneno, Rotura de armadura, Parálisis, Retenido, Lisiar, Ceguera, Entumecimiento, Exposición...
- **Las maldiciones y marcas** aplican los efectos de su gema (menos en los monstruos más raros).
- **Las condiciones cuentan:** las bonificaciones del árbol y del equipo contra un enemigo en un estado (congelado, con la vida llena, raro...) y
  mientras tú estás en uno (has matado hace poco, con poca vida, rodeado...).

### Habilidades con mecánicas propias
Cada habilidad sigue los números de su propia gema: cadenas, proyectiles, mechas, retrasos de maldición, duraciones, enfriamientos, cargas. Muchas
tienen además mecánicas propias, por ejemplo:
- **Tótems y esbirros:** el monstruo del juego que levanta cada gema, a su nivel, con su propio ataque o hechizo, su vida y
  tus modificadores de esbirros. Los enemigos más cerca de uno que de ti lo atacan.
- **Bonificaciones en el suelo:** Estandartes, Runas, Suelo consagrado, Líneas ley.
- **Energía y activaciones:** Lanzar al... y las Conjuraciones ganan energía según el Poder del enemigo y activan su hechizo.
- **Suelo y cosas que quedan atrás:** Cristales de hielo, Remolinos y Torbellinos, Suelo irregular, Fisuras, las lanzas
  de Campo de lanzas, Jaula de huesos, las pústulas de Crecimiento tóxico, núcleos de cadáver.
- **Consumir un estado o una carga:** Pulso elemental, Explosión maléfica, Disparo certero, Destrozahuesos, Drenaje de estados alterados, las Sobrecargas.
- **Explosiones al morir o detonar:** Detonar muertos, Detonar vivos, Heraldo de sangre, Miedo aplastante, Repulsión.

Cuando los datos del juego omiten un valor (un tiempo, una cantidad), el código lo indica en un comentario `note:`. Un número que
usa un valor propio del simulador en lugar del del juego se dibuja con "~".

### Las habilidades se ven como en el juego
Más de noventa habilidades usan los efectos, colores, tiempos y formas del propio juego, tomados de sus archivos de efectos y comprobados
con sus vídeos de habilidades. Las habilidades que aún no están hechas usan un efecto más simple de su elemento.

## Ajustes
Tiene su propia pestaña:
- El atajo de la comprobación de precios, la liga, los vendedores y el ±%, y el comparador de equipo.
- Las teclas del simulador.
- General: abrir al iniciar Windows, solo un icono en el área de notificación (sin botón en la barra de tareas) y el idioma.

## Privacidad
- Sin cuentas, telemetría ni analíticas.
- Tus builds y ajustes se quedan en tu ordenador (`%LOCALAPPDATA%\Exilewright`). `log.txt`, ahí mismo, guarda lo que fue mal
  la última vez que se ejecutó, y nunca sale de tu ordenador.
- Consulta en GitHub si hay una versión más reciente de sí misma, y solo la descarga cuando eliges actualizar.
- Cualquier otra cosa sale solo cuando la pides: una build importada o compartida a través del sitio que elijas (pobb.in,
  poe.ninja, Maxroll, poe2db, pastebin, rentry), la web de comercio oficial cuando valoras un objeto o buscas equipo,
  y poe2scout cuando valoras moneda o algo que se apila.
- El chat de IA envía tus mensajes y la build abierta solo a la IA que conectes: un servidor de modelos en tu ordenador,
  el proveedor cuya clave de API guardaste (Anthropic, OpenAI, Google; la clave se queda en tu ordenador y solo va a ese
  proveedor) o el programa propio del proveedor en el que iniciaste sesión con tu suscripción (Claude Code, Codex).

## Comentarios
¿Has encontrado un error, un número que no coincide con el juego, o tienes una idea?
[Abre una incidencia](https://github.com/mrtinotano/Exilewright/issues/new/choose) (hay un formulario para cada caso).

El proyecto no acepta pull requests: se cierran solas, así que escribe una incidencia en su lugar.

## Para desarrolladores
### Ejecutar desde el código fuente
- `python serve.py` sirve el planificador en http://127.0.0.1:8765 para un navegador (`start.cmd`, o
  `python serve.py open`, también lo abre ahí).
- `python serve.py app` lo abre en su propia ventana (necesita `pip install pywebview`).
- Las builds hechas en el navegador se quedan en el navegador: tráelas con Exportar e Importar.
- Los datos que necesita la aplicación (`poe2_data/available/`, imágenes incluidas) están en el repositorio, así que funciona nada más clonarlo.
- La superposición sobre el juego necesita un Python con tkinter; fuera de Windows, inicia el servidor con
  `python3 serve.py overlay`.

### Compilar la versión
`packaging/build_app.py` genera `dist/Exilewright/Exilewright.exe`, un zip portable y el instalador (`packaging/installer.iss`, que necesita
Inno Setup 6). Necesita Python 3.14 (python.org) y pywebview, en las versiones de `packaging/requirements.txt` (consulta el principio de
`packaging/build_app.py`). En macOS genera `dist/Exilewright.app` y `dist/Exilewright.dmg`, con
`packaging/requirements-mac.txt`: el flujo de trabajo manual `.github/workflows/mac.yml` lo compila, firma y notariza. La versión es `VERSION` en
`serve.py`: el título de la ventana, la comprobación de actualizaciones y el instalador la toman de ahí.

### Regenerar los datos tras un parche del juego
Necesita Path of Exile 2 instalado.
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
- Todo sale de las tablas del propio juego, en sus once idiomas: gemas con sus atributos por nivel, objetos, únicos,
  el árbol de pasivas y los monstruos del simulador.
- `available.py` termina con una autocomprobación que falla si un parche cambia el nombre de una columna que necesita.
- `pob2.py` lee de Path of Building 2 las dos cosas que las tablas no dicen: qué hacen los atributos de cada soporte en el
  cálculo (`pob2.json`) y el número de la web de comercio para cada modificador de objeto (`trade_mods.json`).

`AGENTS.md` describe cómo está organizado el proyecto y sus reglas, para asistentes de programación.

## Apoyo
Exilewright es gratis. Si te ayuda y quieres agradecer el trabajo, puedes
[invitarme a un café en Ko-fi](https://ko-fi.com/adriamartin). ¡Gracias!

<a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Invítame a un café en Ko-fi"></a>
