import { create } from 'zustand';
export const useStore = create((set, get) => ({
    // Wallet state
    wallet: {
        active: false,
        connected: false,
    },
    setWalletAddress: (address) => set((state) => ({
        wallet: { ...state.wallet, address, connected: true },
    })),
    setWalletConnected: (connected) => set((state) => ({
        wallet: { ...state.wallet, connected },
    })),
    setWalletBalance: (balance) => set((state) => ({
        wallet: { ...state.wallet, balance },
    })),
    setWalletError: (error) => set((state) => ({
        wallet: { ...state.wallet, error },
    })),
    disconnect: () => set({
        wallet: { active: false, connected: false },
        user: null,
    }),
    // User state
    user: null,
    setUser: (user) => set({ user }),
    clearUser: () => set({ user: null }),
    // Agents state
    agents: [],
    setAgents: (agents) => set({ agents }),
    addAgent: (agent) => set((state) => ({
        agents: [agent, ...state.agents],
    })),
    updateAgent: (agentId, agent) => set((state) => ({
        agents: state.agents.map((a) => (a.appId.toString() === agentId ? agent : a)),
    })),
    selectedAgent: null,
    setSelectedAgent: (agent) => set({ selectedAgent: agent }),
    // Tasks state
    tasks: [],
    setTasks: (tasks) => set({ tasks }),
    addTask: (task) => set((state) => ({
        tasks: [task, ...state.tasks],
    })),
    updateTask: (taskId, task) => set((state) => ({
        tasks: state.tasks.map((t) => (t.taskId === taskId ? task : t)),
    })),
    // Loading states
    isLoading: false,
    setIsLoading: (isLoading) => set({ isLoading }),
    // Notifications
    notifications: [],
    addNotification: (type, message, duration = 5000) => set((state) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNotifications = [
            ...state.notifications,
            { id, type: type, message, duration },
        ];
        if (duration > 0) {
            setTimeout(() => {
                get().removeNotification(id);
            }, duration);
        }
        return { notifications: newNotifications };
    }),
    removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
    })),
    // Last transaction
    lastTxHash: undefined,
    setLastTxHash: (txHash) => set({ lastTxHash: txHash }),
}));
