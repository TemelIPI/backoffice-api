# ConfigurateurPC — Backoffice

Interface d'administration et configurateur utilisateur pour ConfigurateurPC.com.

## Stack technique
- **React**
- **Axios** pour les appels API
- **React Router** pour la navigation

## Prérequis

L'API doit tourner sur `http://localhost:3000`.

## Installation

```bash
npm install
```

## Lancer l'application

```bash
npm start
```

L'application tourne sur `http://localhost:3001`.

## Accès
Admin : 
- Login: temel@test.com
- mdp : 123456

User : 
- login : test@test.com
- mdp : 123456

### Admin
Se connecter avec un compte `role: admin`.

Accès à :
- Dashboard avec statistiques
- Gestion des composants (CRUD + prix partenaires)
- Gestion des catégories
- Gestion des partenaires marchands
- Gestion des utilisateurs
- Gestion des configurations

### Utilisateur
Se connecter avec un compte `role: user`.

Accès à :
- Configurateur PC (sélection de composants, comparaison prix partenaires)
- Mes configurations (sauvegarde, export PDF)

## Créer un compte admin

1. S'inscrire sur `/login`
2. Se connecter en admin existant
3. Aller dans **Utilisateurs** → modifier le rôle en `admin`