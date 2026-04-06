// ════════════════════════════════════════════════════════════
//  CONFIGURATION DES CATÉGORIES
// ════════════════════════════════════════════════════════════

const CATEGORIES = [
    {
        key: 'Personne', label: 'Personne', icon: '👤',
        fields: [
            { key: 'prenom',      label: 'Prénom',            type: 'text' },
            { key: 'nom',         label: 'Nom',               type: 'text' },
            { key: 'naissance',   label: 'Date de naissance', type: 'text', ph: 'ex : 1930' },
            { key: 'deces',       label: 'Date de décès',     type: 'text', ph: 'ex : 1996' },
            { key: 'description', label: 'Description',       type: 'textarea' },
        ],
        title: f => [f.prenom, f.nom].filter(Boolean).join(' ') || '(sans nom)',
    },
    {
        key: 'Structure', label: 'Structure', icon: '🏛️',
        fields: [
            { key: 'nom',         label: 'Nom',         type: 'text' },
            { key: 'type',        label: 'Type',        type: 'select',
              opts: ['Entreprise','Association','Institution','Parti politique','Organisation','Autre'] },
            { key: 'fondee',      label: 'Fondée en',   type: 'text', ph: 'ex : 1905' },
            { key: 'dissoute',    label: 'Dissoute en', type: 'text', ph: 'ex : 2001' },
            { key: 'description', label: 'Description', type: 'textarea' },
        ],
        title: f => f.nom || '(sans nom)',
    },
    {
        key: 'Texte', label: 'Texte', icon: '📄',
        fields: [
            { key: 'titre',       label: 'Titre',              type: 'text' },
            { key: 'type',        label: 'Type',               type: 'select',
              opts: ['Livre','Article','Rapport','Discours','Lettre','Autre'] },
            { key: 'date',        label: 'Date de publication', type: 'text', ph: 'ex : 1979' },
            { key: 'description', label: 'Description',        type: 'textarea' },
        ],
        title: f => f.titre || '(sans titre)',
    },
    {
        key: 'Lieu', label: 'Lieu', icon: '📍',
        fields: [
            { key: 'nom',         label: 'Nom',         type: 'text' },
            { key: 'type',        label: 'Type',        type: 'select',
              opts: ['Ville','Région','Pays','Bâtiment','Lieu géographique','Autre'] },
            { key: 'pays',        label: 'Pays',        type: 'text' },
            { key: 'description', label: 'Description', type: 'textarea' },
        ],
        title: f => f.nom || '(sans nom)',
    },
    {
        key: 'Période', label: 'Période', icon: '📅',
        fields: [
            { key: 'nom',         label: 'Nom',         type: 'text' },
            { key: 'debut',       label: 'Début',       type: 'text', ph: 'ex : 1981' },
            { key: 'fin',         label: 'Fin',         type: 'text', ph: 'ex : 1995' },
            { key: 'description', label: 'Description', type: 'textarea' },
        ],
        title: f => f.nom || '(sans nom)',
    },
    {
        key: 'Évènement', label: 'Évènement', icon: '⚡',
        fields: [
            { key: 'nom',         label: 'Nom',         type: 'text' },
            { key: 'date',        label: 'Date',        type: 'text', ph: 'ex : 10 mai 1981' },
            { key: 'lieu',        label: 'Lieu',        type: 'fiche-ref', refCat: 'Lieu' },
            { key: 'description', label: 'Description', type: 'textarea' },
        ],
        title: f => f.nom || '(sans nom)',
    },
];

// ════════════════════════════════════════════════════════════
//  ÉTAT
// ════════════════════════════════════════════════════════════

let state = {
    fiches:           [],       // { id, category, fields:{} }
    relations:        [],       // { id, fromId, toId, label }
    currentCat:       'Personne',
    currentSubCat:    'Personne',
    currentFicheId:   null,     // fiche actuellement affichée
    editingId:        null,     // null = nouvelle fiche, id = modification
    openAddRel:       null,     // 'col1' | 'col2' | null
};

// ════════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════════

let _idCounter = 0;
function uid() { return 'id_' + Date.now() + '_' + (++_idCounter); }

function cat(key)  { return CATEGORIES.find(c => c.key === key); }
function title(f)  { return cat(f.category).title(f.fields); }
function bycat(k)  { return state.fiches.filter(f => f.category === k); }

function esc(s) {
    if (s == null) return '';
    return String(s)
        .replace(/&/g,'&amp;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;');
}

function displayFieldValue(field, val) {
    if (!val) return '<span style="color:var(--text-muted)">—</span>';
    if (field.type === 'fiche-ref') {
        const fiche = state.fiches.find(f => f.id === val);
        return fiche ? esc(title(fiche)) : '<span style="color:var(--text-muted)">(supprimé)</span>';
    }
    if (field.type === 'textarea') {
        return esc(val).replace(/\n/g, '<br>');
    }
    return esc(val);
}

// ════════════════════════════════════════════════════════════
//  RENDER PRINCIPAL
// ════════════════════════════════════════════════════════════

function render() {
    renderGrandTabs();
    renderMain();
}

function renderGrandTabs() {
    document.getElementById('grandTabs').innerHTML = CATEGORIES.map(c => `
        <div class="grand-tab ${state.currentCat === c.key ? 'active' : ''}"
             onclick="selectCat('${c.key}')">
            ${c.icon} ${c.label}
            <span class="count">${bycat(c.key).length}</span>
        </div>
    `).join('');
}

function renderMain() {
    const c = cat(state.currentCat);
    document.getElementById('mainContent').innerHTML = `
        <div>
            ${renderFicheList(c)}
        </div>
        <div>
            ${renderFicheDetail(c)}
            ${renderRelationsCard(c)}
        </div>
    `;
}

// ════════════════════════════════════════════════════════════
//  RENDER — LISTE DES FICHES (colonne gauche)
// ════════════════════════════════════════════════════════════

function renderFicheList(c) {
    const fiches = bycat(c.key);
    const items = fiches.length
        ? fiches.map(f => `
            <div class="fiche-item ${state.currentFicheId === f.id ? 'selected' : ''}"
                 onclick="selectFiche('${f.id}')">
                <span class="fiche-name">${esc(title(f))}</span>
                <span class="fiche-actions">
                    <button class="btn btn-ghost" style="padding:0.2rem 0.4rem;font-size:0.75rem"
                            onclick="event.stopPropagation(); openModal('${f.id}')">✏️</button>
                    <button class="btn btn-danger-ghost" style="padding:0.2rem 0.4rem;font-size:0.75rem"
                            onclick="event.stopPropagation(); deleteFiche('${f.id}')">🗑</button>
                </span>
            </div>
        `).join('')
        : `<div class="empty-state">Aucune fiche ${c.label} pour l'instant.</div>`;

    return `
        <div class="card">
            <div class="card-title">
                Fiches ${c.label}
                <button class="btn btn-primary btn-sm" onclick="openModal(null)">+ Nouvelle</button>
            </div>
            <div class="fiche-list">${items}</div>
        </div>
    `;
}

// ════════════════════════════════════════════════════════════
//  RENDER — DÉTAIL DE LA FICHE COURANTE (colonne droite, haut)
// ════════════════════════════════════════════════════════════

function renderFicheDetail(c) {
    if (!state.currentFicheId) {
        return `<div class="card"><div class="empty-state">Sélectionnez une fiche pour voir son détail.</div></div>`;
    }

    const f = state.fiches.find(x => x.id === state.currentFicheId);
    if (!f) {
        state.currentFicheId = null;
        return `<div class="card"><div class="empty-state">Sélectionnez une fiche.</div></div>`;
    }

    const fiches = bycat(c.key);
    const idx    = fiches.findIndex(x => x.id === state.currentFicheId);

    const fields = c.fields.map(field => `
        <div class="fiche-detail-field">
            <div class="fiche-detail-label">${field.label}</div>
            <div class="fiche-detail-value">${displayFieldValue(field, f.fields[field.key] || '')}</div>
        </div>
    `).join('');

    return `
        <div class="card">
            <div class="card-title">
                <span>${esc(title(f))}</span>
                <div style="display:flex;align-items:center;gap:0.375rem;flex-shrink:0">
                    <button class="btn btn-ghost btn-sm" onclick="navigateFiche(-1)"
                            ${idx > 0 ? '' : 'disabled'} title="Précédent">◀</button>
                    <span style="font-size:0.7rem;color:var(--text-muted)">${idx + 1} / ${fiches.length}</span>
                    <button class="btn btn-ghost btn-sm" onclick="navigateFiche(1)"
                            ${idx < fiches.length - 1 ? '' : 'disabled'} title="Suivant">▶</button>
                    <button class="btn btn-primary btn-sm" onclick="openModal('${f.id}')">✏ Modifier</button>
                    <button class="btn btn-danger-ghost btn-sm" onclick="deleteFiche('${f.id}')">🗑</button>
                </div>
            </div>
            <div class="fiche-detail">${fields}</div>
        </div>
    `;
}

// ════════════════════════════════════════════════════════════
//  RENDER — RELATIONS (colonne droite, bas)
// ════════════════════════════════════════════════════════════

function renderRelationsCard(c) {
    if (!state.currentFicheId) {
        return `<div class="card"><div class="empty-state">Sélectionnez une fiche pour voir ses relations.</div></div>`;
    }

    const subTabs = CATEGORIES.map(sc => `
        <div class="sub-tab ${state.currentSubCat === sc.key ? 'active' : ''}"
             onclick="selectSubCat('${sc.key}')">
            ${sc.icon} ${sc.label}
        </div>
    `).join('');

    return `
        <div class="card">
            <div class="card-title">Relations</div>
            <div class="sub-tabs">${subTabs}</div>
            ${renderSubTabContent(state.currentFicheId, c.key, state.currentSubCat)}
        </div>
    `;
}

function renderSubTabContent(ficheId, mainCat, subCat) {
    const mc = cat(mainCat);
    const sc = cat(subCat);

    // col1 : fiche courante (mainCat) → subCat
    const col1Rels = state.relations.filter(r => {
        if (r.fromId !== ficheId) return false;
        const tf = state.fiches.find(x => x.id === r.toId);
        return tf && tf.category === subCat;
    });

    // col2 : subCat → fiche courante (mainCat)
    const col2Rels = state.relations.filter(r => {
        if (r.toId !== ficheId) return false;
        const ff = state.fiches.find(x => x.id === r.fromId);
        return ff && ff.category === subCat;
    });

    const renderRelList = rels => {
        if (!rels.length) return `<div class="empty-rel">Aucune relation</div>`;
        return rels.map(r => {
            const ff = state.fiches.find(x => x.id === r.fromId);
            const tf = state.fiches.find(x => x.id === r.toId);
            if (!ff || !tf) return '';
            return `
                <div class="rel-item">
                    <div class="rel-item-body">
                        <div class="rel-fiches">
                            <span class="badge badge-${ff.category}" title="${esc(title(ff))}">${esc(title(ff))}</span>
                            <span class="rel-arrow">→</span>
                            <span class="badge badge-${tf.category}" title="${esc(title(tf))}">${esc(title(tf))}</span>
                        </div>
                        ${r.label ? `<div class="rel-label">${esc(r.label)}</div>` : ''}
                    </div>
                    <button class="btn btn-danger-ghost" style="padding:0.15rem 0.4rem;font-size:0.75rem"
                            onclick="deleteRelation('${r.id}')">✕</button>
                </div>
            `;
        }).join('');
    };

    return `
        <div class="rel-columns">
            <div>
                <div class="rel-col-title">${mc.icon} ${mc.label} → ${sc.icon} ${sc.label}</div>
                ${renderRelList(col1Rels)}
                ${renderAddRelForm('col1', ficheId, subCat, 'from')}
            </div>
            <div>
                <div class="rel-col-title">${sc.icon} ${sc.label} → ${mc.icon} ${mc.label}</div>
                ${renderRelList(col2Rels)}
                ${renderAddRelForm('col2', ficheId, subCat, 'to')}
            </div>
        </div>
    `;
}

// Formulaire d'ajout de relation dans une colonne
// role 'from' : ficheId est FROM, on choisit le TO parmi subCat
// role 'to'   : ficheId est TO,   on choisit le FROM parmi subCat
function renderAddRelForm(colKey, ficheId, subCat, role) {
    const sc = cat(subCat);
    const otherFiches = bycat(subCat).filter(f => f.id !== ficheId);

    if (!otherFiches.length) {
        return `<div style="font-size:0.7rem;color:var(--text-muted);margin-top:0.5rem">
            Créez des fiches ${sc.label} pour ajouter des relations.
        </div>`;
    }

    const isOpen = state.openAddRel === colKey;
    const opts   = otherFiches.map(f => `<option value="${f.id}">${esc(title(f))}</option>`).join('');

    return `
        <button class="add-rel-toggle" onclick="toggleAddRel('${colKey}')">
            ${isOpen ? '▲ Fermer' : '+ Ajouter une relation'}
        </button>
        <div class="add-rel-form ${isOpen ? 'open' : ''}">
            <div class="form-group" style="margin-bottom:0.5rem">
                <label>${sc.icon} ${sc.label}</label>
                <select id="addrel_${colKey}_other">${opts}</select>
            </div>
            <div class="form-group" style="margin:0 0 0.5rem">
                <label>Label (optionnel)</label>
                <input type="text" id="addrel_${colKey}_label" placeholder="ex : auteur de, parle de…">
            </div>
            <div class="add-rel-actions">
                <button class="btn btn-ghost btn-sm" onclick="toggleAddRel('${colKey}')">Annuler</button>
                <button class="btn btn-primary btn-sm"
                        onclick="addRelation('${colKey}','${ficheId}','${role}')">Ajouter</button>
            </div>
        </div>
    `;
}

// ════════════════════════════════════════════════════════════
//  MODAL — CRÉATION / MODIFICATION DE FICHE
// ════════════════════════════════════════════════════════════

function openModal(id) {
    state.editingId = id || null;
    renderModal();
    document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
    state.editingId = null;
    document.getElementById('modalOverlay').classList.add('hidden');
}

function handleOverlayClick(event) {
    if (event.target === event.currentTarget) closeModal();
}

function renderModal() {
    const c       = cat(state.currentCat);
    const editing = state.editingId ? state.fiches.find(f => f.id === state.editingId) : null;

    const fields = c.fields.map(field => {
        const val = editing ? (editing.fields[field.key] || '') : '';
        let input;

        if (field.type === 'textarea') {
            input = `<textarea name="${field.key}" rows="3">${esc(val)}</textarea>`;

        } else if (field.type === 'select') {
            const opts = field.opts.map(o =>
                `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`
            ).join('');
            input = `<select name="${field.key}"><option value="">— choisir —</option>${opts}</select>`;

        } else if (field.type === 'fiche-ref') {
            const refFiches = bycat(field.refCat);
            const opts = refFiches.map(f =>
                `<option value="${f.id}" ${val === f.id ? 'selected' : ''}>${esc(title(f))}</option>`
            ).join('');
            input = `<select name="${field.key}"><option value="">— aucun —</option>${opts}</select>`;

        } else {
            input = `<input type="text" name="${field.key}" value="${esc(val)}" placeholder="${esc(field.ph || '')}">`;
        }

        return `<div class="form-group"><label>${field.label}</label>${input}</div>`;
    }).join('');

    document.getElementById('modalContent').innerHTML = `
        <div class="modal-header">
            <span class="modal-title">
                ${editing ? `Modifier — ${esc(title(editing))}` : `Nouvelle fiche ${c.label}`}
            </span>
            <button class="modal-close" onclick="closeModal()">✕</button>
        </div>
        <form id="ficheForm" onsubmit="submitFiche(event,'${c.key}')">
            ${fields}
            <div class="form-actions">
                <button type="submit" class="btn btn-primary btn-sm">
                    ${editing ? '✔ Mettre à jour' : '+ Créer'}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" onclick="closeModal()">Annuler</button>
            </div>
        </form>
    `;
}

// ════════════════════════════════════════════════════════════
//  ACTIONS — FICHES
// ════════════════════════════════════════════════════════════

function selectCat(key) {
    state.currentCat      = key;
    state.currentFicheId  = null;
    state.openAddRel      = null;
    render();
}

function selectSubCat(key) {
    state.currentSubCat = key;
    state.openAddRel    = null;
    renderMain();
}

function selectFiche(id) {
    state.currentFicheId = id;
    state.openAddRel     = null;
    renderMain();
}

function navigateFiche(dir) {
    const fiches = bycat(state.currentCat);
    const idx    = fiches.findIndex(x => x.id === state.currentFicheId);
    const newIdx = idx + dir;
    if (newIdx >= 0 && newIdx < fiches.length) {
        state.currentFicheId = fiches[newIdx].id;
        state.openAddRel     = null;
        renderMain();
    }
}

function submitFiche(event, catKey) {
    event.preventDefault();
    const form   = event.target;
    const c      = cat(catKey);
    const fields = {};
    c.fields.forEach(field => {
        const el = form.elements[field.key];
        if (el) fields[field.key] = el.value.trim();
    });

    if (state.editingId) {
        const idx = state.fiches.findIndex(f => f.id === state.editingId);
        if (idx !== -1) state.fiches[idx].fields = fields;
    } else {
        const newFiche = { id: uid(), category: catKey, fields };
        state.fiches.push(newFiche);
        state.currentFicheId = newFiche.id;
    }

    closeModal();
    render();
}

function deleteFiche(id) {
    const f = state.fiches.find(x => x.id === id);
    if (!f) return;
    if (!confirm(`Supprimer "${title(f)}" ? Les relations associées seront aussi supprimées.`)) return;
    state.fiches    = state.fiches.filter(x => x.id !== id);
    state.relations = state.relations.filter(r => r.fromId !== id && r.toId !== id);
    if (state.currentFicheId === id) {
        const remaining = bycat(state.currentCat);
        state.currentFicheId = remaining.length > 0 ? remaining[0].id : null;
    }
    render();
}

// ════════════════════════════════════════════════════════════
//  ACTIONS — RELATIONS
// ════════════════════════════════════════════════════════════

function toggleAddRel(colKey) {
    state.openAddRel = state.openAddRel === colKey ? null : colKey;
    renderMain();
}

function addRelation(colKey, ficheId, role) {
    const otherId = document.getElementById(`addrel_${colKey}_other`).value;
    const label   = document.getElementById(`addrel_${colKey}_label`).value.trim();

    if (!otherId) return;

    const fromId = role === 'from' ? ficheId : otherId;
    const toId   = role === 'from' ? otherId : ficheId;

    if (fromId === toId) {
        alert('Une fiche ne peut pas être en relation avec elle-même.');
        return;
    }
    if (state.relations.some(r => r.fromId === fromId && r.toId === toId)) {
        alert('Cette relation existe déjà.');
        return;
    }

    state.relations.push({ id: uid(), fromId, toId, label });
    state.openAddRel = null;
    renderMain();
}

function deleteRelation(id) {
    state.relations = state.relations.filter(r => r.id !== id);
    renderMain();
}

// ════════════════════════════════════════════════════════════
//  IMPORT / EXPORT JSON
// ════════════════════════════════════════════════════════════

function exportJSON() {
    const data = {
        exportedAt: new Date().toISOString(),
        fiches:     state.fiches,
        relations:  state.relations,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: 'fiches.json' });
    a.click();
    URL.revokeObjectURL(url);
}

function importJSON(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const data = JSON.parse(e.target.result);
            if (!Array.isArray(data.fiches)) { alert('Format JSON invalide.'); return; }
            if (state.fiches.length > 0) {
                if (!confirm('Remplacer les données existantes par celles du fichier importé ?')) {
                    input.value = ''; return;
                }
            }
            state.fiches         = data.fiches    || [];
            state.relations      = data.relations || [];
            state.currentFicheId = null;
            state.openAddRel     = null;
            render();
        } catch {
            alert('Impossible de lire ce fichier JSON.');
        }
        input.value = '';
    };
    reader.readAsText(file);
}

// ════════════════════════════════════════════════════════════
//  INIT
// ════════════════════════════════════════════════════════════

render();
