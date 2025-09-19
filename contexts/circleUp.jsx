import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebaseConfig";

const CircleContext = createContext();

export const CircleProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // 🔄 Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        return;
      }

      // Fetch extra info from Firestore
      const userDoc = await getDoc(doc(db, "Users", firebaseUser.uid));
      if (userDoc.exists()) {
        setUser({ ...firebaseUser, ...userDoc.data() });
      } else {
        setUser(firebaseUser);
      }
    });

    return unsubscribe;
  }, []);

  // 👤 Sign up user
  async function createUser(name, email, password) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "Users", cred.user.uid), { // use setDoc and UID as ID
      uid: cred.user.uid,
      name,
      email,
      password,
    });
    return { success: true, user: { uid: cred.user.uid, name, email } };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

  // 🔑 Sign in
  async function signIn(email, password) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);

      // Fetch Firestore data
      const userDoc = await getDoc(doc(db, "Users", cred.user.uid));
      if (userDoc.exists()) {
        setUser({ ...cred.user, ...userDoc.data() });
        return { success: true, user: { ...cred.user, ...userDoc.data() } };
      } else {
        setUser(cred.user);
        return { success: true, user: cred.user };
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // 🔒 Sign out
  const logOut = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <CircleContext.Provider value={{ user, setUser, createUser, signIn, logOut }}>
      {children}
    </CircleContext.Provider>
  );
};

export const useCircle = () => useContext(CircleContext);
