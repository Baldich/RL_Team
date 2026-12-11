# Lliurament final de ProTube

ProTube és una plataforma de vídeo sota demanda. Els visitants poden explorar el catàleg, cercar vídeos i reproduir-los. Els usuaris amb sessió poden publicar contingut, participar en les converses i gestionar la seva biblioteca.

## Membres de l’equip

| Nom | Correu institucional |
| --- | --- |
| Aleix Baldich | abaldicha@edu.tecnocampus.cat |
| Hector Givica | hgivicaie@edu.tecnocampus.cat |
| Jordi Prat | jpratd@edu.tecnocampus.cat |
| Arnau Sala | asalag@edu.tecnocampus.cat |

## Estat de l’MVP

| Funcionalitat o requisit | Estat | Detall |
| --- | --- | --- |
| Registre, inici i tancament de sessió | Fet | Autenticació amb correu i contrasenya i sessió gestionada pel servidor. |
| Perfil d’usuari | Fet | Edició del perfil propi i consulta pública del nom visible, l’avatar i la descripció. |
| Catàleg de vídeos | Fet | Catàleg públic paginat amb vídeos de mostra del `videoGrabber` i vídeos pujats pels usuaris. |
| Reproducció i detall | Fet | Reproductor web amb títol, descripció, categoria, etiquetes i comentaris. |
| Pujada de vídeos | Fet | Publicació per a usuaris autenticats, amb validació del fitxer i generació de miniatures. |
| Edició de metadades | Fet | El propietari pot editar la descripció, la categoria i les etiquetes dels seus vídeos. |
| Cerca | Fet | Cerca per títol i descripció amb resultats paginats i ordenació per rellevància. |
| Comentaris, respostes i m’agrades | Fet | Lectura pública, respostes en fils i interaccions associades al compte autenticat. |
| Analítiques | Fet | El creador pot consultar les visualitzacions, els comentaris i els m’agrades dels seus vídeos. S’ha verificat l’accés des de **My analytics**, obrint `/analytics` directament i recarregant la pàgina. |
| Persistència | Fet | PostgreSQL 16 desa les dades de l’aplicació. Els vídeos i les miniatures es desen al directori multimèdia. |
| Lliurament amb contenidors | Fet | Docker Compose arrenca l’aplicació i PostgreSQL. Spring Boot serveix el frontend compilat al port `8080`. |
| Integració contínua | Fet | GitHub Actions compila el projecte, executa les proves amb cobertura, passa ESLint i inclou una feina separada per a les proves de navegador. |
| Proves automatitzades i cobertura | Fet | La validació local va superar 114 proves de backend i 122 de frontend i els llindars de cobertura de JaCoCo i Jest. |
| Posades en comú dels sprints | Fet | Cada membre explicava a l’equip què havia implementat i com funcionava. |
| Proves E2E de navegador (NFR-02) | Fet | La suite Playwright valida en Chromium contra l’aplicació en mode `prod` i PostgreSQL real: autenticació i errors, rutes privades, pujades i validacions, perfils, propietat i metadades de vídeos, cerca i reproducció, comentaris i fils, m’agrades, analítiques i estats de vídeo no trobat. |

## Millores implementades

| Millora | Què aporta |
| --- | --- |
| Llistes de reproducció privades | Cada usuari pot crear i eliminar llistes, desar-hi vídeos des del reproductor i retirar-ne entrades. |
| Subscripcions a canals | Els perfils públics mostren els vídeos del creador. Els usuaris autenticats poden seguir altres canals i consultar-los a **Subscriptions**. |
| Tema clar i fosc | El tema es pot canviar des de la capçalera. La preferència es conserva al navegador. |
| Ordenació del catàleg | Els resultats es poden ordenar per rellevància, data d’incorporació, visualitzacions o durada. La durada s’obté del fitxer de vídeo amb FFprobe. |

El frontend utilitza ESLint. El pipeline desa els informes de cobertura de Jest i JaCoCo. Els prompts relacionats amb les històries i les millores es conserven a [`prompts/`](prompts/).

## Organització de l’equip

Vam fer servir Trello per organitzar el backlog i seguir les tasques. A cada sprint ens repartíem les tasques i cadascú es responsabilitzava de la seva. Quan una tasca estava acabada, la persona que l’havia fet explicava a la resta què havia implementat i com funcionava. Així tots els membres podíem seguir els canvis del projecte.

Vam treballar amb branques de funcionalitat i pull requests. Un membre de l’equip revisava els PR dels altres abans d’integrar els canvis. `develop` era la branca d’integració i `main` era la branca de lliurament.

## Variables d’entorn

| Variable | Ús | Valor amb Docker Compose |
| --- | --- | --- |
| `ENV_PROTUBE_DB_USER` | Usuari de PostgreSQL. | `protube` per defecte. |
| `ENV_PROTUBE_DB_PASS` | Contrasenya de PostgreSQL. | `protube` com a valor de demostració local. Si cal una altra contrasenya, es configura a l’entorn d’execució. |
| `ENV_PROTUBE_DB` | Nom de la base de dades. | `protube` per defecte. |
| `ENV_PROTUBE_STORE_DIR` | Directori de l’ordinador que conté els vídeos i les miniatures. Ha de permetre escriptura per admetre pujades. | `./store` per defecte. Compose el munta a `/store/` dins del contenidor. |
| `ENV_PROTUBE_DB_HOST` | Host de PostgreSQL dins de la xarxa de Compose. | `db`, configurat al fitxer Compose. |
| `ENV_PROTUBE_GROUP_ID` | Identificador que utilitza l’eina `videoGrabber`. | `10` per defecte. Només s’utilitza quan s’executa l’eina. |
| `ENV_PROTUBE_GOOGLE_CLIENT_ID` i `ENV_PROTUBE_GOOGLE_CLIENT_SECRET` | Credencials opcionals de Google OAuth. | Buides. El lliurament utilitza autenticació amb correu i contrasenya. |

Amb els valors de demostració, l’arrencada local funciona amb la configuració de Compose. Qualsevol secret real es configura fora del repositori. Si el professor necessita un secret per executar el projecte, se li facilita per correu electrònic.

## Com executar el projecte

Amb Docker i Docker Compose disponibles, executa aquesta comanda des de l’arrel del repositori:

```shell
docker compose up -d --build
```

Obre [http://localhost:8080](http://localhost:8080). La primera arrencada pot trigar uns minuts perquè el perfil `prod` compila el frontend i l’incorpora a Spring Boot. Per seguir el progrés:

```shell
docker compose logs -f backend
```

El catàleg inicial es carrega a partir dels fitxers inclosos a `store/`. El [fitxer `compose.yaml`](compose.yaml) defineix els serveis, els ports i els volums. La [guia de desenvolupament](DEVELOPMENT.md) conté més detalls d’execució i de validació.

## Com executar les proves de navegador

Amb Docker Compose, Node.js 22 o posterior i FFmpeg al `PATH`, executa aquestes comandes des de l’arrel del repositori:

```shell
npm --prefix e2e ci
npm --prefix e2e run install:browser
npm --prefix e2e test
```

La suite obre Chromium contra una instància temporal de ProTube amb PostgreSQL. Utilitza una base de dades i un magatzem multimèdia propis, que es netegen quan acaben les proves. Consulta la [guia de les proves E2E](e2e/README.md) per veure els fluxos coberts i com obtenir les traces si alguna prova falla.
