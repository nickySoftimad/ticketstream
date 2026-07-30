import { useEffect } from "react";
import { useLocation } from "wouter";

/**
 * Home redirects to DashboardPage (root route is handled in App.tsx)
 * This file is kept for backward compatibility.
 */
export default function Home() {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation("/");
  }, []);
  return null;
}
