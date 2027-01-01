# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Sito personale di Andrea Storci: portfolio pubblico in tre lingue più pannello admin. Next.js 16 (App Router), React 19, TypeScript strict, MongoDB con driver nativo, CSS scritto a mano.

## Obiettivo

Modernizzare il sito e tenerlo aggiornato e sicuro, con codice che Andrea riesca a leggere e modificare da solo. Quindi:

- Preferisci la soluzione più semplice e diff piccoli, con un solo tema per volta: non mischiare aggiornamenti di dipendenze, refactor e grafica.
- Non aggiungere dipendenze se bastano la piattaforma, Next.js o un pacchetto già installato.
- Commenti, messaggi all'utente e changelog sono in italiano.

## Comandi

```bash
npm run dev            # sviluppo con Turbopack, http://localhost:3000
npm run dev:all        # come sopra, raggiungibile dalla rete locale
npm run build          # build di produzione
npx eslint src         # lint del codice sorgente
npx tsc --noEmit       # controllo dei tipi
npm audit              # vulnerabilità delle dipendenze
```

`npm run lint` (`eslint .`) analizza anche `.next`: se esiste una build locale produce migliaia di falsi errori. In locale usa `npx eslint src`.

Non ci sono test unitari. I test di sicurezza sono script Python che interrogano un server già avviato:

```bash
pip install -r tests/requirements.txt
python tests/security_tests.py --all
python tests/security_tests.py --test auth            # un solo test
python tests/security_tests_enhanced.py --url http://localhost:3000 --test headers
```

Lanciali solo contro localhost, salvo richiesta esplicita: inviano payload d'attacco e fanno scattare il rate limit. I nomi dei test sono in `main()` di ciascuno script; `tests/SECURITY_TESTING_GUIDE.md` li spiega.

Prima di dire che una modifica è finita: `npx eslint src`, `npx tsc --noEmit` e `npm run build`. Se tocca API, autenticazione o upload, anche i test di sicurezza pertinenti.

## Architettura

### Dati e lingue

- In MongoDB c'è **una collection per lingua** (`it-IT`, `es-ES`, `en-GB`), ognuna con **un solo documento** `PersonalData`: progetti, competenze, contatti e anche i testi delle sezioni. Le altre collection sono `users` e `logs` (un documento, id in `LOGS_ID`).
- Progetti e competenze sono array senza id. `/api/delete` rimuove **per indice in tutte e tre le lingue**, quindi gli array devono restare allineati: stesso ordine e stessa lunghezza.
- `src/app/types/index.ts` (`@ctypes`) contiene i tipi condivisi e le costanti `LANGUAGES_TYPES` e `ATTRIBUTES`, usate anche negli schemi zod. L'elenco delle lingue è duplicato in `types/OOB.ts`.
- `types/PersonalInfo.ts`, nonostante la cartella, è il **client delle API** usato da sito e admin: carica, aggiunge, elimina e traduce. `getRoute()` cita anche route non ancora create (`addContact`, `addEducation`, `addExperience`, `addLanguage`).
- `src/lib/mongodb.ts` si connette con un `await` a livello di modulo: importarlo apre la connessione, e senza URI lancia un errore. Non importarlo in componenti client né nel middleware.

### Sito pubblico

`src/app/page.tsx` è interamente client: registra la visita con `POST /api/logs`, legge la lingua dal cookie `language`, scarica i dati con `PersonalInfo` e li passa alle sezioni in `components/sections/`.

### Admin

`/admin` è una sola pagina: le "sottopagine" non sono route ma stato in `PageSelectorContext`, salvato nel cookie `page`. Per aggiungerne una servono il componente in `admin/components/pages/`, l'export nel suo `index.ts` e un `case` in `PageSelector.tsx`. I context si importano da `@providers`.

`AuthProvider` reindirizza al login solo lato client: è esperienza d'uso, non protezione. La protezione vera sta nelle API.

### API e sicurezza

- Il login emette un JWT HS256 (`src/lib/auth.ts`, 24 ore) nel cookie httpOnly `auth_token`.
- `src/middleware.ts` centralizza autenticazione, rate limit, controlli sul Content-Type e header di sicurezza, CSP compresa. Le route **non** ricontrollano il token.
- L'autenticazione vale solo per i percorsi in `PROTECTED_PATHS`, confrontati per prefisso. Una route non elencata è pubblica; `/api/data/add` copre tutte le `add*`.
- I percorsi protetti escono in anticipo dal middleware: rate limit, controlli sul Content-Type e header che stanno più sotto non vengono applicati.
- Il rate limit è in memoria: si azzera al riavvio e vale per un solo processo.
- I file caricati stanno in `UPLOAD_DIR`, fuori dal repo, con nome UUID, e sono serviti da `/api/uploads/[filename]`.

### Stile

Non c'è Tailwind, anche se alcune classi ne imitano i nomi: esistono solo se definite nei CSS. Gli stili sono in `src/app/style/` (sito) e `src/app/admin/style/` (admin), un file per componente; i colori sono variabili in `:root` di `style/globals.css`. Gli alias di import sono in `tsconfig.json`.

## Regole per le API

1. Ogni route che scrive, cancella o consuma servizi a pagamento va in `PROTECTED_PATHS`. Verifica che senza cookie risponda 401.
2. Valida ogni body con uno schema zod (`safeParse`, risposta 400), come in `api/data/addSkill/route.ts`. Passa a MongoDB solo `check.data`, mai il body grezzo.
3. Registra l'errore con `console.error` e rispondi con un messaggio generico: niente `${err}` nella risposta.
4. Per i percorsi su disco riusa i controlli di `api/files/remove/route.ts`: nome in formato UUID e percorso finale dentro `UPLOAD_DIR`.
5. Un nuovo dominio esterno caricato dal browser va aggiunto alla CSP nel middleware. Non allentare la CSP per far funzionare qualcosa.
6. Solo le variabili `NEXT_PUBLIC_*` arrivano al browser: non metterci segreti. Non stampare il contenuto di `.env`.

## Aggiornare le dipendenze

1. Parti da `npm audit` e `npm outdated`: prima le vulnerabilità, poi il resto.
2. Patch e minor insieme. Le major una alla volta, leggendo prima la guida di migrazione ufficiale.
3. `next` ed `eslint-config-next` vanno tenuti alla stessa versione; lo stesso vale per `react` e `react-dom`.
4. Non usare `npm audit fix --force`: può installare major incompatibili.
5. Dopo ogni passo esegui i controlli finali e prova a mano home, login e admin.

## Skill

- `ponytail`: per scrivere, correggere o semplificare codice. `ponytail-review` rivede una modifica, `ponytail-audit` l'intero repo.
- `frontend-design`: per nuova interfaccia o restyling. Usa le variabili CSS di `:root`, aggiornandole se serve, invece di scrivere colori fissi nei componenti.
- `security-review`: prima di unire modifiche ad API, autenticazione, middleware o upload.

Se una skill contrasta con questo file, vale questo file. La semplicità non giustifica mai togliere validazione, autenticazione o gestione degli errori.

## Versioni e rilascio

- Scrivi le modifiche rilevanti in `CHANGELOG.md` sotto `[Unreleased]` (formato Keep a Changelog), con voci che iniziano per `- `.
- La versione ufficiale è nel file `VERSION`.
- `scripts/release.sh <versione>` si lancia da `master` pulito e allineato a origin: aggiorna `VERSION` e changelog e crea il commit. È escluso da git (`*.sh`), quindi esiste solo in locale.
- `.github/workflows/deploy.yml` controlla il codice (audit, lint, build) a ogni push o pull request su `master`. Non pubblica nulla: la messa in produzione è gestita da Coolify, fuori dal repo.
- Release, tag e push solo su richiesta esplicita.
