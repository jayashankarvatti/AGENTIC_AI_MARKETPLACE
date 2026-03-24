import { create } from 'zustand';
import type { Agent, Task, WalletState, User } from '../types/index';

interface StoreState {
  // Wallet state
  wallet: WalletState;
  setWalletAddress: (address: string) => void;
  setWalletConnected: (connected: boolean) => void;
  setWalletBalance: (balance: number) => void;
  setWalletError: (error?: string) => void;
  disconnect: () => void;

  // User state
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;

  // Agents state
  agents: Agent[];
  setAgents: (agents: Agent[]) => void;
  addAgent: (agent: Agent) => void;
  updateAgent: (agentId: string, agent: Agent) => void;
  selectedAgent: Agent | null;
  setSelectedAgent: (agent: Agent | null) => void;

  // Tasks state
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, task: Task) => void;

  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // Notifications
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    duration?: number;
  }>;
  addNotification: (type: string, message: string, duration?: number) => void;
  removeNotification: (id: string) => void;

  // Last transaction
  lastTxHash?: string;
  setLastTxHash: (txHash: string) => void;
}

export const useStore = create<StoreState>((set: any, get: any) => ({
  // Wallet state
  wallet: {
    active: false,
    connected: false,
  },
  setWalletAddress: (address: string) =>
    set((state: StoreState) => ({
      wallet: { ...state.wallet, address, connected: true },
    })),
  setWalletConnected: (connected: boolean) =>
    set((state: StoreState) => ({
      wallet: { ...state.wallet, connected },
    })),
  setWalletBalance: (balance: number) =>
    set((state: StoreState) => ({
      wallet: { ...state.wallet, balance },
    })),
  setWalletError: (error?: string) =>
    set((state: StoreState) => ({
      wallet: { ...state.wallet, error },
    })),
  disconnect: () =>
    set({
      wallet: { active: false, connected: false },
      user: null,
    }),

  // User state
  user: null,
  setUser: (user: User) => set({ user }),
  clearUser: () => set({ user: null }),

  // Agents state
  agents: [],
  setAgents: (agents: Agent[]) => set({ agents }),
  addAgent: (agent: Agent) =>
    set((state: StoreState) => ({
      agents: [agent, ...state.agents],
    })),
  updateAgent: (agentId: string, agent: Agent) =>
    set((state: StoreState) => ({
      agents: state.agents.map((a: Agent) => (a.appId.toString() === agentId ? agent : a)),
    })),
  selectedAgent: null,
  setSelectedAgent: (agent: Agent | null) => set({ selectedAgent: agent }),

  // Tasks state
  tasks: [],
  setTasks: (tasks: Task[]) => set({ tasks }),
  addTask: (task: Task) =>
    set((state: StoreState) => ({
      tasks: [task, ...state.tasks],
    })),
  updateTask: (taskId: string, task: Task) =>
    set((state: StoreState) => ({
      tasks: state.tasks.map((t: Task) => (t.taskId === taskId ? task : t)),
    })),

  // Loading states
  isLoading: false,
  setIsLoading: (isLoading: boolean) => set({ isLoading }),

  // Notifications
  notifications: [],
  addNotification: (type: string, message: string, duration: number = 5000) =>
    set((state: StoreState) => {
      const id = Math.random().toString(36).substr(2, 9);
      const newNotifications = [
        ...state.notifications,
        { id, type: type as any, message, duration },
      ];
      if (duration > 0) {
        setTimeout(() => {
          get().removeNotification(id);
        }, duration);
      }
      return { notifications: newNotifications };
    }),
  removeNotification: (id: string) =>
    set((state: StoreState) => ({
      notifications: state.notifications.filter((n: any) => n.id !== id),
    })),

  // Last transaction
  lastTxHash: undefined,
  setLastTxHash: (txHash: string) => set({ lastTxHash: txHash }),
}));
