import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  KEY,
  loadModel,
  saveModel,
  uid,
  validateModel,
  type Model,
  type Attempt,
  type Result,
  type Assessment,
  type Match,
} from "./logic";
import type { Category } from "./data";
type Context = {
  model: Model;
  warning: string;
  setWarning: (s: string) => void;
  update: (f: (m: Model) => Model) => void;
  attempt: (
    stage: number,
    category: Category,
    concept: string,
    questionId: string,
    correct: boolean,
    mode?: Attempt["mode"],
    actor?: string,
  ) => void;
  complete: (r: Result) => void;
  assessment: (a: Assessment) => void;
  match: (m: Match) => void;
};
const Store = createContext<Context | null>(null);
export function Provider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadModel);
  const [model, setModel] = useState(initial.model);
  const [warning, setWarning] = useState(initial.warning);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try {
        const incoming: unknown = JSON.parse(e.newValue);
        if (validateModel(incoming)) setModel(incoming);
      } catch {}
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const update = (f: (m: Model) => Model) =>
    setModel((prev) => {
      const next = f(prev);
      if (!saveModel(next))
        queueMicrotask(() =>
          setWarning(
            "儲存空間不足或瀏覽器禁止儲存。請立即匯出學習紀錄，這次變更只保留在目前畫面。",
          ),
        );
      return next;
    });
  const attempt: Context["attempt"] = (
    stage,
    category,
    concept,
    questionId,
    correct,
    mode = "practice",
    actor,
  ) =>
    update((m) => ({
      ...m,
      attempts: [
        ...m.attempts,
        {
          id: uid(),
          at: new Date().toISOString(),
          playerId: actor ?? m.currentId ?? "未設定",
          stage,
          category,
          concept,
          questionId,
          correct,
          mode,
        },
      ],
    }));
  const complete = (r: Result) =>
    update((m) => ({
      ...m,
      players: m.players.map((p) =>
        p.id === m.currentId ? { ...p, results: [...p.results, r] } : p,
      ),
    }));
  const assessment = (a: Assessment) =>
    update((m) => ({
      ...m,
      players: m.players.map((p) =>
        p.id === m.currentId ? { ...p, assessments: [...p.assessments, a] } : p,
      ),
    }));
  const match = (v: Match) =>
    update((m) => ({ ...m, matches: [...m.matches, v] }));
  return (
    <Store.Provider
      value={{
        model,
        warning,
        setWarning,
        update,
        attempt,
        complete,
        assessment,
        match,
      }}
    >
      {children}
    </Store.Provider>
  );
}
export const useStore = () => {
  const s = useContext(Store);
  if (!s) throw Error("Store unavailable");
  return s;
};
export const usePlayer = () => {
  const { model } = useStore();
  return model.players.find((p) => p.id === model.currentId);
};
