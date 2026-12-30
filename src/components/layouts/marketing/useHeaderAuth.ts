import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

/** Who is signed in, for the marketing navbars. */
export function useHeaderAuth() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return { user, signedIn: isAuthenticated && !isLoading, signOut };
}
