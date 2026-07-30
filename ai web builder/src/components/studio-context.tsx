"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AgentMessage, Project, ProviderConfig } from "../lib/types";
import { createStarterProject } from "../lib/project";
import { loadChat, loadProject, loadProvider, saveChat, saveProject, saveProvider } from "../lib/storage";

type StudioContextValue = {
  project: Project;
  setProject: React.Dispatch<React.SetStateAction<Project>>;
  provider: ProviderConfig;
  setProvider: React.Dispatch<React.SetStateAction<ProviderConfig>>;
  messages: AgentMessage[];
  setMessages: React.Dispatch<React.SetStateAction<AgentMessage[]>>;
  resetProject: () => void;
};

const Context = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [project, setProject] = useState<Project>(() => loadProject() ?? createStarterProject());
  const [provider, setProvider] = useState<ProviderConfig>(() => loadProvider());
  const [messages, setMessages] = useState<AgentMessage[]>(() => loadChat());

  useEffect(() => saveProject(project), [project]);
  useEffect(() => saveProvider(provider), [provider]);
  useEffect(() => saveChat(messages), [messages]);

  const value = useMemo(
    () => ({
      project,
      setProject,
      provider,
      setProvider,
      messages,
      setMessages,
      resetProject: () => setProject(createStarterProject())
    }),
    [project, provider, messages]
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStudio() {
  const value = useContext(Context);
  if (!value) throw new Error("useStudio must be used inside StudioProvider");
  return value;
}
