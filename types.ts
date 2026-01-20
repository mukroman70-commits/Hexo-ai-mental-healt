
export enum VoiceMode {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Persona {
  name: string;
  title: string;
  description: string;
  voiceName: string;
  traits: string[];
}

export interface UserSubscription {
  isVip: boolean;
  trialEndsAt: Date | null;
  subscriptionEndsAt: Date | null;
}
