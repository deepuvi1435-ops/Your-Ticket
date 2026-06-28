import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export type UserRole = 'student' | 'staff' | 'admin' | null;

interface User {
  id: string;
  name: string;
  role: UserRole;
  department?: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    selectedRole: UserRole,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Handle user state changes
  function onAuthStateChanged(firebaseUser: FirebaseAuthTypes.User | null) {
    if (firebaseUser) {
      // Fetch user details from Firestore
      firestore()
        .collection('users')
        .doc(firebaseUser.uid)
        .get()
        .then(documentSnapshot => {
          if (documentSnapshot.exists) {
            const userData = documentSnapshot.data();
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: userData?.name || 'User',
              role: userData?.role as UserRole,
              department: userData?.department,
            });
          } else {
            console.warn('User authenticated but no Firestore record found.');
            setUser(null);
          }
          setIsLoading(false);
        })
        .catch(error => {
          console.error('Error fetching user profile:', error);
          setUser(null);
          setIsLoading(false);
        });
    } else {
      setUser(null);
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber; // unsubscribe on unmount
  }, []);

  const login = async (
    email: string,
    password: string,
    selectedRole: UserRole,
  ) => {
    try {
      // 1. Attempt Firebase Auth Login
      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password,
      );
      const uid = userCredential.user.uid;

      // 2. Fetch User Record to Verify Role
      const userDoc = await firestore().collection('users').doc(uid).get();

      if (!userDoc.exists) {
        await auth().signOut();
        throw new Error('User record does not exist in the database.');
      }

      const userData = userDoc.data();
      const dbRole = userData?.role;

      // 3. Strict Role Check
      if (dbRole !== selectedRole) {
        // Mismatch! Logout immediately.
        await auth().signOut();
        const roleName = selectedRole?.charAt(0).toUpperCase() + selectedRole!.slice(1);
        throw new Error(
          `Access Denied: You are not registered as ${roleName}.`,
        );
      }

      // Success - state will update via onAuthStateChanged
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/invalid-email')
        throw new Error('Invalid email address.');
      if (error.code === 'auth/user-not-found')
        throw new Error('User not found.');
      if (error.code === 'auth/wrong-password')
        throw new Error('Incorrect password.');
      throw error;
    }
  };

  const logout = async () => {
    await auth().signOut();
  };

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role || null, isLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
