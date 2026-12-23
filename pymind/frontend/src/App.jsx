import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";
import AuthPage from "./pages/AuthPage";
import ChatPage from "./pages/ChatPage";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    user,
    justSignedOut,
    signIn,
    signUp,
    signInDemo,
    signOut,
    changePlan,
  } = useAuth();

  if (!user) {
    return (
      <AuthPage
        justSignedOut={justSignedOut}
        onSignIn={signIn}
        onSignUp={signUp}
        onSignInDemo={signInDemo}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <ChatPage
      user={user}
      onSignOut={signOut}
      onChangePlan={changePlan}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
}
