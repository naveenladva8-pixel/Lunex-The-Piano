import { create } from 'zustand';

interface UIState {
  activeTab: string;
  callState: null | { callId: string; type: 'VOICE' | 'VIDEO'; status: string; remoteUser: any };
  incomingCall: null | { callId: string; type: 'VOICE' | 'VIDEO'; caller: any };
  toast: null | { message: string; type: 'success' | 'error' | 'info' };

  setActiveTab: (tab: string) => void;
  setCallState: (state: UIState['callState']) => void;
  setIncomingCall: (call: UIState['incomingCall']) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: 'home',
  callState: null,
  incomingCall: null,
  toast: null,

  setActiveTab: (activeTab) => set({ activeTab }),
  setCallState: (callState) => set({ callState }),
  setIncomingCall: (incomingCall) => set({ incomingCall }),
  showToast: (message, type = 'info') => {
    set({ toast: { message, type } });
    setTimeout(() => set({ toast: null }), 3000);
  },
  clearToast: () => set({ toast: null }),
}));
