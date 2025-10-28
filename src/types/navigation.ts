// src/types/navigation.ts
export type RootStackParamList = {
  Main: undefined;
  Auth: undefined;
  CaseDetails: { caseId: string };
  Profile: undefined;
  Settings: undefined;
  Chat: { caseId?: string };
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Cases: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  CaseDetails: { caseId: string };
  NewCase: undefined;
};

export type CasesStackParamList = {
  CasesList: undefined;
  CaseDetails: { caseId: string };
  NewCase: undefined;
};

export type ChatStackParamList = {
  ChatList: undefined;
  ChatScreen: { caseId?: string; chatId?: string };
};

export type ProfileStackParamList = {
  ProfileScreen: undefined;
  Settings: undefined;
  EditProfile: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
