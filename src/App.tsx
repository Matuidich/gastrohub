import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Navbar from "./components/Navbar";
import PageMetadata from "./components/PageMetadata";
import { AuthProvider } from "./context/AuthContext";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PageMetadata />
        <a className="skip-link" href="#contenido">Saltar al contenido</a>
        <Navbar />
        <AppRoutes />
        <footer className="site-footer">
          <div className="shell footer-inner">
            <strong>GastroHub</strong>
            <span>Proyecto de Tecnologías Web II · SIS-215</span>
          </div>
        </footer>
      </AuthProvider>
    </BrowserRouter>
  );
}
