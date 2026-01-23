import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Vote from "./pages/Vote";
import Confirmation from "./pages/Confirmation";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import { useRefreshSessionMutation } from "@/services/api";
import { useAppDispatch } from "@/hooks/redux";
import { clearAuth, setCredentials } from "@/store/slices/authSlice";

const App = () => {
  const dispatch = useAppDispatch();
  const [refreshSession] = useRefreshSessionMutation();
  const attemptedRefresh = useRef(false);

  useEffect(() => {
    if (attemptedRefresh.current) return;
    attemptedRefresh.current = true;

    let isMounted = true;

    const hydrateSession = async () => {
      try {
        const response = await refreshSession().unwrap();
        if (!isMounted || !response.accessToken) return;
        dispatch(setCredentials({ accessToken: response.accessToken, user: response.user }));
      } catch (error) {
        if (isMounted) {
          dispatch(clearAuth());
        }
      }
    };

    hydrateSession();

    return () => {
      isMounted = false;
    };
  }, [dispatch, refreshSession]);

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/vote" element={<Vote />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="/admin" element={<Admin />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  );
};

export default App;
