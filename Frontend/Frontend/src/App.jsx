
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import AppRoutes from "./routes/AppRoutes";
import { getMyProfile } from "./features/auth/authService";
import {
  setCredentials,
  setLoading,
  logout,
} from "./features/auth/authSlice";

function App() {
  const dispatch = useDispatch();
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const restoreAuthentication = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        dispatch(setLoading(false));

        if (isMounted) {
          setAuthChecking(false);
        }

        return;
      }

      dispatch(setLoading(true));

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
          dispatch(logout());
        }
      } catch (error) {
        localStorage.removeItem("accessToken");
        dispatch(logout());
      } finally {
        if (isMounted) {
          setAuthChecking(false);
        }
      }
    };

    restoreAuthentication();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-600">
          Loading your account...
        </p>
      </div>
    );
  }

  return <AppRoutes />;
}

export default App;
