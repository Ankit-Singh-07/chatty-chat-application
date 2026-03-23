import Navbar from "../components/Navbar";
import { Toaster } from "react-hot-toast";
import { useThemeStore } from "../store/useThemeStore";
import { useEffect } from "react";
import CallOverlay from "../components/CallOverlay";

/**
 * MainLayout Component
 * 
 * A layout component that provides consistent structure across the application.
 * It handles theme application, includes the Navbar, and wraps the application content.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render within the layout
 * @returns {JSX.Element} - Rendered MainLayout with Navbar, Toaster, and content
 */
const MainLayout = ({ children }) => {
  const { theme } = useThemeStore();

  // Apply theme to HTML element
  useEffect(() => {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-base-100">
      <Navbar />
      <main>{children}</main>
      <CallOverlay />
      <Toaster position="top-center" />
    </div>
  );
};

export default MainLayout;