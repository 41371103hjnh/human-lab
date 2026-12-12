import {ExperienceProvider} from './experienceContext';
import ReactDOM from "react-dom/client";
import { Provider } from "./store";
import App from "./App";
import { KnowledgeProvider } from './knowledgeContext';
import "./styles.css";
import './knowledge.css';
import './storybook.css';
import './activities.css';
import './systemCards.css';
ReactDOM.createRoot(document.getElementById("root")!).render(
  <Provider>
    <KnowledgeProvider><ExperienceProvider><App /></ExperienceProvider></KnowledgeProvider>
  </Provider>,
);
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
