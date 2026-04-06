# Gestionnaire de Fiches

Application web locale pour créer et gérer des fichiers JSON destinés à l'entraînement d'une IA générative.

## Contexte

L'application permet de constituer une base de données documentaire structurée, exportable en JSON. Elle est conçue pour alimenter un assistant IA qui pourra répondre à des questions comme *"Raconte-moi une anecdote impliquant telle personne dans telle période"*.

## Fonctionnement

Ouvrir `index.html` dans un navigateur. Aucun serveur, aucune dépendance.

Les données ne sont pas conservées entre les sessions. Le workflow est : **importer** un fichier JSON existant → modifier → **exporter**.

## Structure des données

Six types d'objets (**grands onglets**) :

| Objet | Champs principaux |
|---|---|
| Personne | Prénom, nom, dates de naissance/décès, description |
| Structure | Nom, type, dates de fondation/dissolution, description |
| Texte | Titre, type, date de publication, description |
| Lieu | Nom, type, pays, description |
| Période | Nom, début, fin, description |
| Évènement | Nom, date, lieu (lié), description |

Les objets peuvent être mis en **relation** entre eux. Chaque relation a une direction (A → B) et un label optionnel (ex : *auteur de*, *parle de*).

## Interface

- **Grands onglets** (barre du haut) : navigation entre les types d'objets
- **Colonne gauche** : liste des fiches du type sélectionné
- **Colonne droite (haut)** : détail de la fiche sélectionnée, avec navigation ◀ ▶
- **Colonne droite (bas)** : relations de la fiche courante, filtrées par **petit onglet**

## Format du JSON exporté

```json
{
  "exportedAt": "2026-04-06T...",
  "fiches": [
    {
      "id": "id_...",
      "category": "Personne",
      "fields": {
        "prenom": "Leonardo",
        "nom": "Benatov",
        "naissance": "1890",
        "description": "Sculpteur, élève de Rodin..."
      }
    }
  ],
  "relations": [
    {
      "id": "id_...",
      "fromId": "id_personne",
      "toId": "id_texte",
      "label": "auteur de"
    }
  ]
}
```

## Stack

HTML / CSS / JS — pas de framework, pas de dépendances.
