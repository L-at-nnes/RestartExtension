# Restart Extensions

[🇬🇧 Read in English](./README.md)

Extension Chrome/Edge qui redémarre automatiquement vos extensions en un clic. Idéale si vous laissez votre navigateur ouvert pendant des jours et que vos extensions deviennent instables.

## Compatibilité

**Fonctionne sur :**
- Chrome
- Microsoft Edge
- Brave
- Opera
- Vivaldi
- *Tous les navigateurs basés sur Chromium*

**Ne fonctionne PAS sur Gecko :**

Gecko bloque volontairement l'API `management.setEnabled()` pour des raisons de sécurité. Mozilla autorise uniquement les thèmes ou les extensions déployées via politique d'entreprise à utiliser cette API. Il n'existe aucun contournement technique possible.

Pour un navigateur Gecko, vous devez redémarrer manuellement vos extensions via `about:addons`.

## Installation

1. Ouvrez `brave://extensions/` (ou `edge://extensions/` pour Edge)
2. Activez le **Mode développeur** (coin supérieur droit)
3. Cliquez sur **Charger l'extension non empaquetée**
4. Sélectionnez le dossier `chromium-version`
5. Acceptez la permission `management` si demandée

## Utilisation

1. Cliquez sur l'icône de l'extension dans la barre d'outils
2. Le popup affiche la liste de vos extensions
3. Décochez celles que vous voulez exclure (elles resteront dans la liste d'exclusion)
4. Cliquez sur **Restart Selected**
5. L'extension désactive puis réactive chaque extension ciblée (redémarrage)
6. Une notification confirme les extensions redémarrées

## Paramètres

L'extension inclut des paramètres accessibles depuis l'icône engrenage :
- **Délai entre disable/enable** : temps d'attente en millisecondes (par défaut 300ms)
- **Afficher la notification** : affiche/masque la notification de fin (désactivée par défaut)

Les exclusions sont gérées directement depuis le popup (décochez une extension pour l'exclure).

## Limites et remarques

- L'extension demande la permission `management` (nécessaire pour gérer les autres extensions)
- Les extensions système ou gérées par l'entreprise avec `mayDisable=false` ne seront pas redémarrées
- La désactivation/réactivation peut entraîner une perte d'état temporaire pour certaines extensions
- L'extension ne redémarre pas les onglets ou le navigateur, seulement le code des extensions
- Si une organisation gère votre navigateur, certaines extensions peuvent être verrouillées

## Sécurité

Cette extension nécessite des permissions étendues (`management`). **N'installez que des extensions de confiance**. Le code source est ouvert et visible dans le dossier `chromium-version`.

## Développement

Construit avec du JavaScript vanilla et les APIs Chrome (MV3).
