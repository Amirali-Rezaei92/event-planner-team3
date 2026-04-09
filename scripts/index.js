/*
 * Event Planner - Logica applicativa
 * Struttura modulare, modificabile, conforme alle regole tecniche.
 */

// ---------- OGGETTO CENTRALE ----------
const datiEvento = {
    evento: {
        nome: '',
        partecipanti: 0,
        data: '',
        budget: 500,
        note: ''
    },
    invitati: [] // Array di oggetti { nome, stato }
};

// ---------- RIFERIMENTI DOM ----------
// Form evento
const inpNomeEv = document.querySelector('#nome-evento');
const inpNumPart = document.querySelector('#num-partecipanti');
const inpDataEv = document.querySelector('#data-evento');
const inpBudget = document.querySelector('#budget-evento');
const spanValBudget = document.querySelector('#val-budget');
const inpNoteEv = document.querySelector('#note-evento');
const btnSalvaEv = document.querySelector('#btn-salva-evento');

// Feedback errore evento
const errNomeEv = document.querySelector('#err-nome-evento');
const errNumPart = document.querySelector('#err-num-partecipanti');
const errDataEv = document.querySelector('#err-data-evento');

// Invitati
const inpNomeInv = document.querySelector('#nome-invitato');
const selStatoInv = document.querySelector('#stato-invitato');
const btnAggiungiInv = document.querySelector('#btn-aggiungi-invitato');
const errNomeInv = document.querySelector('#err-nome-invitato');

// Lista invitati e messaggio vuoto
const contLista = document.querySelector('#contenitore-lista-invitati');
const msgVuoto = document.querySelector('#msg-lista-vuota');

// Riepilogo
const ripNome = document.querySelector('#rip-nome');
const ripPart = document.querySelector('#rip-partecipanti');
const ripData = document.querySelector('#rip-data');
const ripBudget = document.querySelector('#rip-budget');
const ripNote = document.querySelector('#rip-note');
const contConf = document.querySelector('#cont-confermati');
const contAtt = document.querySelector('#cont-attesa');
const contAnn = document.querySelector('#cont-annullati');

// ---------- FUNZIONI DI UTILITA' ----------
/* Mostra errore in un elemento feedback */
function mostraErrore(elMsg, testo) {
    if (!elMsg) return;
    elMsg.textContent = testo;
    elMsg.parentElement.classList.add('was-validated');
    const input = elMsg.parentElement.querySelector('.form-control, .form-select');
    if (input) input.classList.add('is-invalid');
}

/* Resetta errore per un campo */
function resettaErrore(elMsg) {
    if (!elMsg) return;
    elMsg.textContent = '';
    const parent = elMsg.parentElement;
    parent.classList.remove('was-validated');
    const input = parent.querySelector('.form-control, .form-select');
    if (input) input.classList.remove('is-invalid');
}

/* Verifica se stringa composta solo da numeri */
function soloNumeri(str) {
    const strTrim = str.trim();
    if (strTrim === '') return false;
    for (let i = 0; i < strTrim.length; i++) {
        const c = strTrim[i];
        if (c < '0' || c > '9') return false;
    }
    return true;
}

/* Verifica se data e' futura */
function dataFutura(dataStr) {
    if (!dataStr) return false;
    const dataIns = new Date(dataStr);
    const ora = new Date();
    return dataIns > ora;
}

/* Aggiorna display slider budget */
function aggiornaLabelBudget() {
    spanValBudget.textContent = inpBudget.value;
}

/* Controlla duplicato invitato (case-insensitive) */
function esisteInvitato(nome) {
    const nomeNorm = nome.trim().toLowerCase();
    for (let i = 0; i < datiEvento.invitati.length; i++) {
        if (datiEvento.invitati[i].nome.toLowerCase() === nomeNorm) {
            return true;
        }
    }
    return false;
}

/* Calcola contatori e aggiorna riepilogo */
function aggiornaContatori() {
    let conf = 0, att = 0, ann = 0;
    for (let i = 0; i < datiEvento.invitati.length; i++) {
        const st = datiEvento.invitati[i].stato;
        if (st === 'confermato') conf++;
        else if (st === 'attesa') att++;
        else if (st === 'annullato') ann++;
    }
    contConf.textContent = conf;
    contAtt.textContent = att;
    contAnn.textContent = ann;
}

/* Renderizza lista invitati nel DOM */
function renderizzaListaInvitati() {
    // Svuota contenitore (tranne messaggio vuoto che gestiamo dopo)
    while (contLista.firstChild) {
        contLista.removeChild(contLista.firstChild);
    }

    const invitati = datiEvento.invitati;
    if (invitati.length === 0) {
        contLista.appendChild(msgVuoto);
        msgVuoto.style.display = 'block';
        return;
    }
    msgVuoto.style.display = 'none';

    for (let i = 0; i < invitati.length; i++) {
        const inv = invitati[i];
        const indice = i;

        // Crea elemento lista
        const itemDiv = document.createElement('div');
        itemDiv.className = 'list-group-item d-flex justify-content-between align-items-center';

        // Span info
        const infoSpan = document.createElement('span');
        let badgeStato = '';
        if (inv.stato === 'confermato') badgeStato = '<span class="badge bg-success ms-2">Confermato</span>';
        else if (inv.stato === 'attesa') badgeStato = '<span class="badge bg-warning text-dark ms-2">In attesa</span>';
        else badgeStato = '<span class="badge bg-danger ms-2">Annullato</span>';
        infoSpan.innerHTML = `${inv.nome} ${badgeStato}`;

        // Contenitore bottoni
        const azioniDiv = document.createElement('div');
        azioniDiv.className = 'lista-item-azioni';

        // Bottone Metti in attesa (mostra solo se non già in attesa)
        if (inv.stato !== 'attesa') {
            const btnAttesa = document.createElement('button');
            btnAttesa.className = 'btn btn-sm btn-outline-warning';
            btnAttesa.textContent = 'In attesa';
            btnAttesa.addEventListener('click', function() {
                gestisciMettiAttesa(indice);
            });
            azioniDiv.appendChild(btnAttesa);
        }

        // Bottone Rimuovi
        const btnRimuovi = document.createElement('button');
        btnRimuovi.className = 'btn btn-sm btn-outline-danger';
        btnRimuovi.textContent = 'Rimuovi';
        btnRimuovi.addEventListener('click', function() {
            gestisciRimuoviInvitato(indice);
        });
        azioniDiv.appendChild(btnRimuovi);

        itemDiv.appendChild(infoSpan);
        itemDiv.appendChild(azioniDiv);
        contLista.appendChild(itemDiv);
    }
}

/* Aggiorna tutta la UI del riepilogo evento e contatori */
function aggiornaRiepilogoCompleto() {
    const ev = datiEvento.evento;
   