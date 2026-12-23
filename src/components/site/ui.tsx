import { createContext, useContext } from "react";

import type { MotionApi } from "./motion";

export type Ui = {
  motion: () => MotionApi | null;
  openInspect: (screen: string, from?: Element | null) => void;
  openDemo: () => void;
  shot: number;
};

export const UiContext = createContext<Ui>({
  motion: () => null,
  openInspect: () => undefined,
  openDemo: () => undefined,
  shot: 0,
});

export const useUi = () => useContext(UiContext);
