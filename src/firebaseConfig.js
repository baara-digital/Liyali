// ============================================================================
// CONFIGURATION FIREBASE POUR LAYALI
// ============================================================================
// Étapes rapides pour activer la sauvegarde cloud (Google + Email + Firestore) :
// 1. Va sur https://console.firebase.google.com/ et crée (ou ouvre) un projet.
// 2. Dans "Paramètres du projet" (icône engrenage) -> "Vos applications",
//    ajoute une application Web (</>).
// 3. Copie l'objet "firebaseConfig" affiché par Firebase et remplace les
//    valeurs ci-dessous entre guillemets.
// 4. Dans le menu "Créer" -> "Authentication" -> "Sign-in method", active :
//    - Google
//    - Adresse e-mail / Mot de passe
// 5. Dans "Créer" -> "Firestore Database", crée la base de données puis colle
//    le contenu du fichier "firestore.rules" dans l'onglet "Règles" et publie.
//
// Tant que les valeurs ci-dessous contiennent "VOTRE_", l'application continue
// de fonctionner à 100 % en local grâce à localStorage sans aucune erreur.
// ============================================================================

import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  // Clé API publique de ton projet Web Firebase
  apiKey: 'AIzaSyAaMMpdbmlLlqrZStRVEgLSUcEyvjAsgeU',

  // Domaine d'authentification
  authDomain: 'layali-aa683.firebaseapp.com',

  // Identifiant unique du projet Firebase
  projectId: 'layali-aa683',

  // Bucket de stockage
  storageBucket: 'layali-aa683.firebasestorage.app',

  // ID de l'expéditeur Firebase Cloud Messaging
  messagingSenderId: '1068330759655',

  // Identifiant unique de ton application Web Firebase
  appId: '1:1068330759655:web:aaf0bf195929a3ca273942',

  // Optionnel : ID Google Analytics
  measurementId: 'G-02HH0YBFF1',
};

/**
 * Vérifie si les vraies clés Firebase ont été renseignées ci-dessus.
 * Tant que les placeholders sont présents, la sauvegarde reste 100 % locale.
 */
export function isFirebaseConfigured() {
  const required = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId,
  ];
  return required.every(
    (value) => typeof value === 'string' && value.trim().length > 0 && !value.includes('VOTRE_')
  );
}

/** @type {import('firebase/app').FirebaseApp | null} */
let app = null;
/** @type {import('firebase/auth').Auth | null} */
let auth = null;
/** @type {import('firebase/firestore').Firestore | null} */
let db = null;
/** @type {import('firebase/auth').GoogleAuthProvider | null} */
let googleProvider = null;

if (isFirebaseConfigured()) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { app, auth, db, googleProvider };
