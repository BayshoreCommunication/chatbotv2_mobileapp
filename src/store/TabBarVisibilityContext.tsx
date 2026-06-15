import { createContext, ReactNode, useContext, useState } from "react";

type TabBarVisibilityState = {
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
};

const TabBarVisibilityContext = createContext<TabBarVisibilityState | null>(null);

export function TabBarVisibilityProvider({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  return (
    <TabBarVisibilityContext.Provider value={{ hidden, setHidden }}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
}

export function useTabBarVisibility() {
  const ctx = useContext(TabBarVisibilityContext);
  if (!ctx) throw new Error("useTabBarVisibility must be inside <TabBarVisibilityProvider>");
  return ctx;
}
