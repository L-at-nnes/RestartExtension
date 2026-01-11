# RestartExtension

[Read in English](./README.md)

## Description

RestartExtension est une extension Chromium qui permet de redémarrer vos extensions sans redémarrer tout le navigateur. Particulièrement utile lorsque vos extensions deviennent lentes ou instables après plusieurs jours d'utilisation continue.

Le service worker utilise un système de maintien en vie ultra-robuste avec 9 couches de protection redondantes pour garantir un fonctionnement continu même après des semaines d'activité.

## Pourquoi cette extension ?

Après 30+ jours d'utilisation continue, les extensions peuvent devenir non-responsives, consommer beaucoup de RAM, ou simplement cesser de fonctionner correctement. Au lieu de fermer tout Brave et perdre vos onglets, vous pouvez maintenant redémarrer uniquement les extensions problématiques en quelques secondes.

**Cas d'usage courants :**
- Une extension devient non-responsive après une longue utilisation
- Une extension consomme trop de RAM
- Vous voulez rafraîchir une extension sans perdre vos onglets
- Une extension plante et a besoin d'un reset

## Fonctionnement

L'extension offre deux modes simples :

### Redémarrage manuel
Sélectionnez les extensions que vous voulez redémarrer et cliquez sur le bouton. L'extension les désactive et réactive rapidement, ce qui réinitialise leur état.

### Redémarrage automatique
Définissez une heure et une fréquence, et vos extensions redémarrent automatiquement selon un calendrier. C'est activé par défaut (4:00 du matin tous les jours).

## Pourquoi j'en aurais besoin ?

Après 30+ jours d'utilisation continue, les extensions peuvent devenir non-responsives, consommer beaucoup de RAM, ou simplement arrêter de fonctionner correctement. Au lieu de fermer tout Brave (et perdre tous vos onglets), vous pouvez maintenant redémarrer uniquement les extensions problématiques en quelques secondes.

**Cas d'usage courants :**
- Une extension devient non-responsif après une longue utilisation
- Une extension consomme trop de RAM
- Vous voulez rafraîchir une extension sans perdre vos onglets
- Une extension plante et a besoin d'un reset

## Installation

1. Téléchargez ou clonez ce repository
2. Ouvrez Brave et allez à `brave://extensions/` (ou `edge://extensions/` pour Edge)
3. Activez le **Mode développeur** (coin supérieur droit)
4. Cliquez sur **Charger l'extension non empaquetée**
5. Sélectionnez le dossier `chromium-version`
6. L'icône de l'extension s'affiche maintenant dans votre barre d'outils

## Utilisation

### Mode manuel
1. Cliquez sur l'icône de l'extension
2. Vous voyez la liste de vos extensions
3. Cliquez pour sélectionner lesquelles redémarrer
4. Utilisez "Sélectionner tout" pour sélection rapide
5. Cliquez sur "Redémarrer la sélection"

### Mode automatique
1. Allez à l'onglet "Auto-Restart"
2. Activez le toggle si nécessaire (activé par défaut)
3. Choisissez l'heure de redémarrage (format 24 heures)
4. Définissez la fréquence (toutes les X heures)
5. Sélectionnez les extensions à redémarrer automatiquement
6. Cliquez sur "Sauvegarder" (le bouton devient vert pour confirmer)

### Paramètres
Cliquez sur l'icône engrenage :
- **Délai (ms)** : Temps d'attente entre la désactivation et réactivation (par défaut : 300ms)
- **Afficher les notifications** : Recevoir des alertes lors des redémarrages

## Fonctionnalités

**Système de maintien en vie ultra-robuste** - 9 couches de protection indépendantes
- 4 alarmes périodiques avec intervalles randomisés
- 4 timers heartbeat avec périodes différentes
- Activité storage continue
- Auto-réparation des alarmes
- Listeners d'événements extension
- Listeners de changement storage
- Fetch périodique vers ressources internes
- Opérations IndexedDB
- Opérations Cache API

**Compatible avec tous les navigateurs Chromium** (Chrome, Edge, Brave, Opera, Vivaldi, etc.)
**Aucune perte de données** - Le redémarrage ne supprime pas les paramètres des extensions
**Deux modes** - Manuel à la demande + planification automatique
**Retour visuel** - Le bouton devient vert pour confirmer la sauvegarde

## Surveillance du Service Worker

Pour vérifier que l'extension reste active 24h/24 :

### Debug Monitor (temps réel)
Ouvrez dans un onglet : `chrome-extension://[VOTRE-ID]/debug-monitor.html`

Le moniteur affiche :
- Status en temps réel (ALIVE/DEAD)
- Dernière activité heartbeat
- Liste des alarmes actives
- Statistiques de santé
- Log d'activité en direct

### Stress Test 24h
Ouvrez dans un onglet : `chrome-extension://[VOTRE-ID]/stress-test.html`

Lance un test de 24 heures pour valider que le worker survit. Vérifie la santé toutes les 30 secondes et génère un rapport complet.

### Vérification Installation
Ouvrez : `chrome-extension://[VOTRE-ID]/install-check.html`

Lance 6 vérifications automatiques pour confirmer que tout fonctionne correctement.  

## Compatibilité navigateur

**Entièrement supporté :**
- Chrome
- Microsoft Edge
- Brave
- Opera
- Vivaldi
- Tous les navigateurs basés sur Chromium

**Non supporté :**
- Firefox (Gecko bloque l'API requise pour des raisons de sécurité)

## Architecture du système de maintien en vie

Le service worker utilise 9 couches de protection indépendantes et redondantes :

### Couche 1 : Alarmes multiples
4 alarmes périodiques avec intervalles différents et randomisés (1min, 30-90s, 15-45s, 6-24s). Chaque alarme vérifie et recrée les autres si nécessaire.

### Couche 2 : Heartbeats multiples
4 timers JavaScript avec périodes variables (8-15s, 15-25s, 25-40s, 5-10s). Utilise des intervalles randomisés pour éviter la détection de pattern.

### Couche 3 : Activité storage continue
Écritures périodiques dans chrome.storage.local toutes les 3-7 secondes avec données randomisées.

### Couche 4 : Auto-réparation des alarmes
Vérification toutes les 20 secondes que toutes les alarmes existent. Recréation automatique des alarmes manquantes.

### Couche 5 : Listeners d'événements extension
Écoute de tous les événements chrome.management.* (onEnabled, onDisabled, onInstalled, onUninstalled).

### Couche 6 : Listeners de changement storage
Écoute de tous les changements dans chrome.storage pour maintenir le worker actif.

### Couche 7 : Fetch périodique
Requêtes fetch vers ressources internes de l'extension toutes les 30-50 secondes.

### Couche 8 : Opérations IndexedDB
Ouverture/fermeture périodique de base de données toutes les 45-75 secondes.

### Couche 9 : Opérations Cache API
Opérations de cache périodiques toutes les 60-90 secondes.

Toutes les couches fonctionnent de manière indépendante et se renforcent mutuellement. Si une couche échoue, les 8 autres continuent de maintenir le worker actif.
