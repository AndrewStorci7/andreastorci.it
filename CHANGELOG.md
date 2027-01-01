# Changelog

Tutte le modifiche rilevanti del sito `andreastorci.it` sono elencate qui.

Il formato segue [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/) e la numerazione segue [Semantic Versioning](https://semver.org/lang/it/).
Durante la beta le versioni sono `M.m.P-beta.N` dove `M` sta per **Major** e si incrementa quando ci sono modifiche maggiori, `m` sta per **Minor** e si incrementa quando ci sono modifiche minori, infine `P` sta per **Patch** e si incrementa quando avvengono piccole risoluzioni di bug.

<!-- le regole e i passaggi di rilascio sono in [doc/versioni.md](doc/versioni.md). -->

Le voci si scrivono sotto **[Unreleased]** mentre si lavora; al rilascio `scripts/release.sh` le sposta nella sezione della nuova versione.

## [Unreleased]

### Security
- Corretta la lettura di file fuori dalla cartella degli upload in `/api/uploads`
- `/api/data/addProject` ora richiede il login
- Aggiornate le dipendenze vulnerabili, tra cui Next.js 16.5.3, React 19.3.1 e il driver MongoDB 7

### Removed
- Dipendenza `react-i18next`, non utilizzata

## [0.1.8] - 2027-01-01

### Added
- **VERSION** e **CHANGELOG** file per la gestioen migliorata e centralizzata delle versioni
- Questa la release di partenza per il vecchio stile del sito; stile minimal, semplice
