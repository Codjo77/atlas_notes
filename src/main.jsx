import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

const rootElement = document.getElementById("root");

class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="app-error">
          <h1>Atlas Notes n'a pas pu démarrer.</h1>
          <p>{this.state.error.message || "Erreur inconnue."}</p>
        </main>
      );
    }
    return this.props.children;
  }
}

try {
  createRoot(rootElement).render(
    <React.StrictMode>
      <RootErrorBoundary>
        <App />
      </RootErrorBoundary>
    </React.StrictMode>,
  );
} catch (error) {
  rootElement.innerHTML = `
    <main class="app-error">
      <h1>Atlas Notes n'a pas pu démarrer.</h1>
      <p>${error instanceof Error ? error.message : "Erreur inconnue."}</p>
    </main>
  `;
}