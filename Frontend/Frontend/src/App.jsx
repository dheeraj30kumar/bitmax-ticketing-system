import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import AppRoutes from "./routes/AppRoutes";
import { getMyProfile } from "./features/auth/authService";
import { setCredentials } from "./features/auth/authSlice";

function App() {
  const dispatch = useDispatch();
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const restoreAuthentication = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const response = await getMyProfile();

        if (response.success && response.data) {
          dispatch(
            setCredentials({
              user: response.data,
            })
          );
        } else {
          localStorage.removeItem("accessToken");
        }
      } catch (error) {
        localStorage.removeItem("accessToken");
      } finally {
        setAuthChecking(false);
      }
    };

    restoreAuthentication();
  }, [dispatch]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-600">Loading your account...</p>
      </div>
    );
  }

  return <AppRoutes />;
}

export default App;