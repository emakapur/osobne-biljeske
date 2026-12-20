# Osobne bilješke (Firebase Auth + Firestore)

Jednostavna web aplikacija (HTML5, CSS3, vanilla JavaScript) za kreiranje, pregled, uređivanje, brisanje i pretragu osobnih bilješki uz autentifikaciju putem Google računa (Firebase Authentication).

## Funkcionalnosti
- Prijava putem Google računa (`signInWithPopup`)
- Prikaz imena, emaila i avatara prijavljenog korisnika
- Odjava (`Sign out`)
- Zaštićeni sadržaj dostupan samo prijavljenim korisnicima
- CRUD rad s bilješkama (dodavanje, pregled, uređivanje, brisanje) i pretraga po naslovu, tekstu ili kategoriji
- Podaci izolovani po korisniku (`uid`) u Firestore bazi
- Responzivan dizajn za desktop i mobilne uređaje

## Kako pokrenuti lokalno
1. Pokreni lokalni server (npr. VS Code Live Server ili `npx serve .`).
2. Otvori dobijenu `localhost` adresu u browseru.
3. Prijavi se putem Googlea i dodaj bilješke.

## Live verzija
- Dodaj link nakon `firebase deploy` (npr. `https://osobne-biljeske.web.app`).
