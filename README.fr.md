# RestartExtension

[Read in English](./README.md)

## C'est quoi ?

RestartExtension est une extension Chromium qui vous permet de redémarrer vos extensions sans redémarrer tout votre navigateur. C'est parfait quand vos extensions ralentissent après plusieurs jours ou semaines d'utilisation.

## Pourquoi j'en aurais besoin ?

Après 30+ jours d'utilisation continue, les extensions peuvent devenir non-responsives, consommer beaucoup de RAM, ou simplement arrêter de fonctionner correctement. Au lieu de fermer tout Chrome (et perdre tous vos onglets), vous pouvez maintenant redémarrer uniquement les extensions problématiques en quelques secondes.

**Cas d'usage courants :**
- Une extension devient non-responsif après une longue utilisation
- Une extension consomme trop de RAM
- Vous voulez rafraîchir une extension sans perdre vos onglets
- Une extension plante et a besoin d'un reset

## Comment ça marche ?

L'extension offre deux modes simples :

### Redémarrage manuel
Sélectionnez les extensions que vous voulez redémarrer et cliquez sur le bouton. L'extension les désactive et réactive rapidement, ce qui réinitialise leur état.

### Redémarrage automatique
Définissez une heure et une fréquence, et vos extensions redémarrent automatiquement selon un calendrier. C'est activé par défaut (4:00 du matin tous les jours).

## Installation

1. Téléchargez ou clonez ce repository
2. Ouvrez votre navigateur et allez à `chrome://extensions/` (ou `edge://extensions/` pour Edge)
3. Activez le **Mode développeur** (coin supérieur droit)
4. Cliquez sur **Charger l'extension non empaquetée**
5. Sélectionnez le dossier `chromium-version`
6. Voilà ! L'icône de l'extension s'affiche maintenant dans votre barre d'outils

## Comment l'utiliser

### Mode manuel
1. Cliquez sur l'icône de l'extension
2. Vous voyez la liste de vos extensions
3. Cliquez pour sélectionner lesquelles redémarrer
4. Utilisez "Sélectionner tout" pour sélection rapide
5. Cliquez sur "Redémarrer la sélection"

### Mode automatique
1. Allez à l'onglet "Auto-Restart"
2. C'est déjà activé par défaut
3. Choisissez l'heure de redémarrage (format 24 heures)
4. Définissez la fréquence (toutes les X heures)
5. Sélectionnez les extensions à redémarrer automatiquement
6. Cliquez sur "Sauvegarder" (le bouton devient vert pour confirmer)

### Paramètres
Cliquez sur l'icône engrenage :
- **Délai (ms)** : Temps d'attente entre la désactivation et réactivation (par défaut : 300ms)
- **Afficher les notifications** : Recevoir des alertes lors des redémarrages

## Fonctionnalités

**Compatible avec tous les navigateurs Chromium** (Chrome, Edge, Brave, Opera, Vivaldi, etc.)  
**Aucune perte de données** - Le redémarrage ne supprime pas les paramètres des extensions  
**Prévention des crashes** - Garde l'extension elle-même en vie (évite les crashes après 30 jours)  
**Deux modes** - Manuel à la demande + planification automatique  
**Retour visuel** - Le bouton devient vert pour confirmer la sauvegarde  

## Compatibilité navigateur

**Entièrement supporté :**
- Chrome
- Microsoft Edge
- Brave
- Opera
- Vivaldi
- Tous les navigateurs basés sur Chromium

**Non supporté :**
- Firefox (Gecko bloque l'API requise pour des raisons de sécurité - aucun contournement possible)

## Dépannage

**Mes extensions ne redémarrent pas ?**
- Assurez-vous d'avoir sélectionné au moins une extension
- Vérifiez que vous avez la permission de gérer les extensions

**Auto-Restart ne fonctionne pas ?**
- Le toggle doit être ACTIVÉ
- N'oubliez pas de cliquer sur Sauvegarder (regardez le vert éclatant)
- Vérifiez que l'heure est correctement définie

**L'extension a crashé ?**
- Ça ne peut pas arriver ! Cette extension inclut une protection intégrée contre les crashes

## Astuces & Conseils

- Auto-Restart est **activé par défaut** à 4:00 du matin
- Le **vert éclatant = Sauvegarde confirmée** (dure 0,5 secondes)
- Le délai est par défaut 300ms (sûr pour la plupart des extensions)
- Vous pouvez redémarrer des extensions sélectivement en les cochant/décochant

## Comment c'est construit

Écrit en JavaScript vanilla en utilisant l'API Management de Chrome (Manifest V3). Pas de frameworks, pas de gaspillage - juste du code simple et efficace.

---

Fait avec soin pour une meilleure expérience Chrome
