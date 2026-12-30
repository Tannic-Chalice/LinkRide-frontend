// PLACEHOLDER: sample chats kept in memory. Nothing is sent to anyone.

export type ChatKind = 'Groups' | 'Rides' | 'Personal';

export type Message = {
  id: string;
  text: string;
  time: string;
  mine: boolean;
};

export type Chat = {
  id: string;
  name: string;
  kind: ChatKind;
  lastSeen: string;
  unread: number;
  messages: Message[];
};

export type Call = {
  id: string;
  name: string;
  time: string;
  type: 'incoming' | 'outgoing' | 'missed';
};

let chats: Chat[] = [
  {
    id: '1',
    name: 'Priya',
    kind: 'Rides',
    lastSeen: '7 min ago',
    unread: 2,
    messages: [
      {id: '1', text: 'Hi, is the 8:15 ride on?', time: '18:28', mine: false},
      {
        id: '2',
        text: 'Yes, I will be at the bus stop by 8:10.',
        time: '18:30',
        mine: true,
      },
      {id: '3', text: 'Great, see you there!', time: '18:31', mine: false},
    ],
  },
  {
    id: '2',
    name: 'Hebbal Carpool',
    kind: 'Groups',
    lastSeen: '12 members',
    unread: 0,
    messages: [
      {
        id: '1',
        text: 'Anyone leaving college at 4:30 today?',
        time: '16:04',
        mine: false,
      },
    ],
  },
  {
    id: '3',
    name: 'Arjun',
    kind: 'Personal',
    lastSeen: 'Yesterday',
    unread: 0,
    messages: [
      {id: '1', text: 'Thanks for the ride!', time: 'Yesterday', mine: false},
    ],
  },
];

// TODO(backend): load the user's chats, newest first.
export const getChats = async (): Promise<Chat[]> => chats;

// TODO(backend): load one chat and mark it as read.
export const openChat = async (id: string): Promise<Chat | null> => {
  chats = chats.map(chat => (chat.id === id ? {...chat, unread: 0} : chat));
  return chats.find(chat => chat.id === id) ?? null;
};

// TODO(backend): send the message.
export const sendMessage = async (
  chatId: string,
  text: string,
  time: string,
): Promise<Message> => {
  const count = chats.find(chat => chat.id === chatId)?.messages.length ?? 0;
  const message = {id: String(count + 1), text, time, mine: true};
  chats = chats.map(chat =>
    chat.id === chatId
      ? {...chat, messages: [...chat.messages, message]}
      : chat,
  );
  return message;
};

// TODO(backend): load the user's calls, newest first.
export const getCalls = async (): Promise<Call[]> => [
  {id: '1', name: 'Priya', time: 'Today, 07:45', type: 'incoming'},
  {id: '2', name: 'Rahul', time: 'Yesterday, 16:20', type: 'outgoing'},
  {id: '3', name: 'Arjun', time: 'Yesterday, 08:05', type: 'missed'},
];
