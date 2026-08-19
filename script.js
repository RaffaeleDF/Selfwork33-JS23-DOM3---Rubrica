/* Ho deciso di usare ID. Così ogni contatto ha un id univoco: mi serve per sapere quale
   riga sto modificando o eliminando */
let contatti = [
  { id: 1, nome: "Marco",   cognome: "Rossi",    telefono: "333 1234567", email: "marco.rossi@email.it" },
  { id: 2, nome: "Giulia",  cognome: "Bianchi",  telefono: "347 7654321", email: "giulia.bianchi@email.it" },
  { id: 3, nome: "Antonio", cognome: "Esposito", telefono: "320 9876543", email: "antonio.esposito@email.it" },
  { id: 4, nome: "Sara",    cognome: "Ferrari",  telefono: "339 2468101", email: "sara.ferrari@email.it" }
];

/* Contatore per generare i prossimi id */
let prossimoId = 5;

/* Quando vale null sto aggiungendo, altrimenti contiene
   l'id del contatto che sto modificando */
let idInModifica = null;


/* RIFERIMENTI AGLI ELEMENTI DEL DOM */

let corpoTabella = document.querySelector("#corpoTabella");
let contenitoreLista = document.querySelector("#contenitoreLista");
let messaggioVuoto = document.querySelector("#messaggioVuoto");
let contatore = document.querySelector("#contatore");

let form = document.querySelector("#formContatto");
let titoloForm = document.querySelector("#titoloForm");
let btnSalva = document.querySelector("#btnSalva");
let btnAnnulla = document.querySelector("#btnAnnulla");
let btnMostra = document.querySelector("#btnMostra");

let campoNome = document.querySelector("#nome");
let campoCognome = document.querySelector("#cognome");
let campoTelefono = document.querySelector("#telefono");
let campoEmail = document.querySelector("#email");


/* DISEGNARE LA TABELLA */

/* Questa funzione ridisegna la tabella da zero leggendo l'array.
   La richiamo dopo ogni modifica: cosi' ho un punto solo che
   si occupa di aggiornare la pagina */
function disegnaTabella() {

  /* map() trasforma ogni contatto in una stringa di HTML,
     join("") le unisce tutte in un'unica stringa */

    let righe = contatti.map( (c) => { //mi ritorna 4 elementi (gli elemetnin del mio array)
      return ` <tr>
        <td>${c.nome}</td>
        <td>${c.cognome}</td>
        <td>${c.telefono}</td>
        <td>${c.email}</td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-outline-primary" data-azione="modifica" data-id="${c.id}">
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-azione="elimina" data-id="${c.id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>`;
    }
   )

    //console.log(righe);
    let html = righe.join(""); //Ho un array con quattro stringhe separate, ma innerHTML non accetta array — vuole una stringa sola, con join le fondo
    //console.log(html);

    corpoTabella.innerHTML = html;
    contatore.textContent = contatti.length; // Contatore dei contatti
    
    if (contatti.length > 0) {
      messaggioVuoto.classList.add("d-none");
    } else {
      messaggioVuoto.classList.remove("d-none");
    }
  
}


btnMostra.addEventListener("click", () => {

  /* toggle con un solo argomento alterna: se la classe c'e' la toglie,
     se non c'e' la mette. Restituisce true quando l'ha aggiunta */
  let nascosta = contenitoreLista.classList.toggle("d-none");

  btnMostra.textContent = nascosta ? "Mostra lista" : "Nascondi lista";
});

/* AGGIUNGERE E MODIFICARE (stesso form) */

form.addEventListener("submit",  (evento) => { //Metto submit in quanto è legato principalmente ai form

   evento.preventDefault() // va usato con submit. Senza questo la pagina si ricarica e perdo tutto

  /* trim() è una funzione cheho trovato che toglie gli spazi all'inizio e alla fine */
  let dati = {
    nome: campoNome.value.trim(),
    cognome: campoCognome.value.trim(),
    telefono: campoTelefono.value.trim(),
    email: campoEmail.value.trim()
  };

  if (idInModifica === null) {

    /* Sto aggiungendo: creo un nuovo oggetto con id nuovo */
    contatti.push({ id: prossimoId, ...dati }); //Con i 3 puntini e come se avessi id: prossimoId, nome: dati.nome, cognome: dati.cognome,
    prossimoId++;

  } else {

    /* Sto modificando: findIndex mi dice in che posizione
       dell'array si trova il contatto con quell'id */
    let posizione = contatti.findIndex( (c) => {
      return c.id === idInModifica;
    });

    /* Lo spread ... copia le proprieta' vecchie e poi quelle nuove,
       che sovrascrivono le prime. Cosi' l'id resta invariato */
    contatti[posizione] = { ...contatti[posizione], ...dati }; //La regola: quando due spread hanno una proprietà con lo stesso nome, vince l'ultimo scritto. Unisco le proprietà del primo col II e quindi l'id compare

    tornaAModalitaAggiunta(); //Riporta il form allo stato iniziale: azzera idInModifica, rimette il titolo "Nuovo contatto",
  }

  form.reset(); //svuota tutti i campi
  disegnaTabella();
});


/* CLIC SUI BOTTONI DELLA TABELLA */

/* I bottoni delle righe non esistono all'avvio: li crea disegnaTabella().
   Quindi ascolto il clic sul <tbody>, che invece c'e' sempre, e poi
   guardo su quale bottone e' avvenuto. */
corpoTabella.addEventListener("click", (evento) => {

  /* closest risale dall'elemento cliccato al bottone piu' vicino:
     serve perche' potrei aver cliccato l'icona dentro il bottone */
  let bottone = evento.target.closest("button");

  if (!bottone) return;

  /* I data-* dell'HTML si leggono con dataset */
  let id = Number(bottone.dataset.id);
  let azione = bottone.dataset.azione;

  if (azione === "elimina") {
    eliminaContatto(id);
  } else if (azione === "modifica") {
    iniziaModifica(id);
  }
});


/* ELIMINARE UN CONTATTO */

function eliminaContatto(id) {

  /* find cerca il contatto per mostrarne il nome nella conferma */
  let contatto = contatti.find( (c) => {
    return c.id === id;
  });

  let conferma = confirm("Vuoi eliminare " + contatto.nome + " " + contatto.cognome + "?");

  if (!conferma) return; //Il return anticipato: se l'utente ha annullato, esce subito e non esegue niente del resto

  /* filter costruisce un NUOVO array senza l'elemento da togliere:
     tengo tutti quelli il cui id e' diverso da quello da eliminare */
  contatti = contatti.filter( (c) => {
    return c.id !== id;
  });

  /* Se stavo modificando proprio questo contatto, annullo la modifica */
  if (idInModifica === id) { //Copre un caso: clicchi la matita su Giulia, il form si riempie, poi clicchi il cestino sempre su Giulia. Senza questo controllo il form resterebbe in modalità modifica puntando a un contatto che non esiste più, e premendo "Salva modifiche" findIndex restituirebbe -1
    tornaAModalitaAggiunta();
    form.reset();
  }

  disegnaTabella();
}


/* MODIFICARE UN CONTATTO */

function iniziaModifica(id) {

  let contatto = contatti.find( (c) => {
    return c.id === id;
  });

  /* Riempio il form con i dati attuali */
  campoNome.value = contatto.nome;
  campoCognome.value = contatto.cognome;
  campoTelefono.value = contatto.telefono;
  campoEmail.value = contatto.email;

  /* Passo il form in modalita' modifica */
  idInModifica = id;
  titoloForm.textContent = "Modifica contatto";
  btnSalva.textContent = "Salva modifiche";
  btnAnnulla.classList.remove("d-none");
  form.closest(".card").classList.add("modalita-modifica");

  disegnaTabella();
  campoNome.focus(); //Mette il cursore dentro questo campo."
}


/* Riporta il form allo stato iniziale */
function tornaAModalitaAggiunta() {
  idInModifica = null;
  titoloForm.textContent = "Nuovo contatto";
  btnSalva.textContent = "Aggiungi contatto";
  btnAnnulla.classList.add("d-none");
  form.closest(".card").classList.remove("modalita-modifica"); // closest() parte dall'elemento stesso e poi risale. Se l'elemento su cui la chiamo corrisponde già al selettore, restituisce sé stesso senza salire
}


btnAnnulla.addEventListener("click", function () {
  tornaAModalitaAggiunta();
  form.reset();
  disegnaTabella();
});


/* AVVIO */

/* Disegno la tabella con i contatti di partenza */
disegnaTabella();
