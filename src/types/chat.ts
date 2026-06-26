import { Timestamp } from "firebase/firestore";

export interface Conversation {
  id?: string;
  juniorId: string;
  seniorId: string;
  
  juniorName: string;
  seniorName: string;
  juniorPhotoURL?: string;
  seniorPhotoURL?: string;

  status: "pending" | "accepted" | "blocked";

  firstMessage: string;
  lastMessage: string;
  lastMessageAt: Timestamp | string; // strings are usually ISO date strings for frontend

  createdAt: Timestamp | string;
  updatedAt: Timestamp | string;
  
  acceptedAt?: Timestamp | string;
  blockedAt?: Timestamp | string;

  unreadForSenior: number;
  unreadForJunior: number;
}

export interface Message {
  id?: string;
  senderId: string;
  receiverId: string;
  text: string;
  type: "text" | "system";
  createdAt: Timestamp | string;
  read: boolean;
}
