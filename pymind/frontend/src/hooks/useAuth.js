import { useCallback, useState } from "react";
import {
  getCurrentSession,
  loginDemoUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserPlan,
} from "../services/auth";

export function useAuth() {
  const [user, setUser] = useState(getCurrentSession);
  const [justSignedOut, setJustSignedOut] = useState(false);

  const signIn = useCallback((credentials) => {
    const session = loginUser(credentials);
    setUser(session);
    setJustSignedOut(false);
    return session;
  }, []);

  const signUp = useCallback((details) => {
    const session = registerUser(details);
    setUser(session);
    setJustSignedOut(false);
    return session;
  }, []);

  const signInDemo = useCallback(() => {
    const session = loginDemoUser();
    setUser(session);
    setJustSignedOut(false);
    return session;
  }, []);

  const signOut = useCallback(() => {
    logoutUser();
    setUser(null);
    setJustSignedOut(true);
  }, []);

  const changePlan = useCallback((planId) => {
    const updated = updateUserPlan(planId);
    if (updated) setUser(updated);
    return updated;
  }, []);

  return {
    user,
    justSignedOut,
    signIn,
    signUp,
    signInDemo,
    signOut,
    changePlan,
  };
}
