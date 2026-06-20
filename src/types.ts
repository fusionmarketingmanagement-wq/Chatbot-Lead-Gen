export interface Lead {
  id: string;
  companySize: string;
  budget: string;
  challenges: string;
  submittedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  inputType?: 'companySize' | 'budget' | 'challenges' | 'none';
}
