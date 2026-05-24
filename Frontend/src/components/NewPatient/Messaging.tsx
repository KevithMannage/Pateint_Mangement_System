// import { useState, useRef, useEffect } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
// import { Button } from "../../components/ui/button";
// import { Input } from "../../components/ui/input";
// import { ScrollArea } from "../../components/ui/scroll-area";
// import { Avatar, AvatarFallback } from "../../components/ui/avatar";
// import { Send, Bot, User } from "lucide-react";

// interface Message {
//   id: string;
//   content: string;
//   sender: 'user' | 'bot';
//   timestamp: Date;
// }

// const Messaging = () => {
//   const [messages, setMessages] = useState<Message[]>([
//     {
//       id: "1",
//       content: "Hello! I'm your health assistant. How can I help you today?",
//       sender: 'bot',
//       timestamp: new Date()
//     }
//   ]);

//   const [newMessage, setNewMessage] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const scrollAreaRef = useRef<HTMLDivElement>(null);

//   const handleSendMessage = async () => {
//     if (!newMessage.trim()) return;

//     // Add user message
//     const userMessage: Message = {
//       id: Date.now().toString(),
//       content: newMessage,
//       sender: 'user',
//       timestamp: new Date()
//     };

//     setMessages(prev => [...prev, userMessage]);
//     setNewMessage("");
//     setIsTyping(true);

//     // Simulate bot response
//     setTimeout(() => {
//       const botMessage: Message = {
//         id: (Date.now() + 1).toString(),
//         content: getBotResponse(userMessage.content),
//         sender: 'bot',
//         timestamp: new Date()
//       };

//       setMessages(prev => [...prev, botMessage]);
//       setIsTyping(false);
//     }, 1500);
//   };

//   const getBotResponse = (userMessage: string): string => {
//     const message = userMessage.toLowerCase();

//     if (message.includes('appointment') || message.includes('schedule')) {
//       return "I can help you schedule an appointment. Would you like me to connect you with your healthcare provider Dr. Sarah Johnson?";
//     }

//     if (message.includes('medication') || message.includes('medicine')) {
//       return "I can see you're currently taking Vitamin D3 1000 IU daily. Is this about your current medication or do you need information about a new prescription?";
//     }

//     if (message.includes('blood pressure') || message.includes('bp')) {
//       return "Your last blood pressure reading was 120/80 mmHg on January 15, 2024, which is in the normal range. Would you like to see your blood pressure trends?";
//     }

//     if (message.includes('test') || message.includes('results') || message.includes('lab')) {
//       return "Your latest lab results from January 10, 2024 show all values within normal range. Would you like me to explain any specific test results?";
//     }

//     if (message.includes('pain') || message.includes('hurt') || message.includes('sick')) {
//       return "I'm sorry to hear you're not feeling well. For urgent medical concerns, please contact your healthcare provider immediately. For non-urgent questions, I can help you understand your medical history or connect you with your doctor.";
//     }

//     return "I understand you're asking about your health. I can help you with information about your medical records, appointments, medications, or test results. What specific information would you like to know?";
//   };

//   const handleKeyPress = (e: React.KeyboardEvent) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       handleSendMessage();
//     }
//   };

//   // Auto scroll to bottom when new messages arrive
//   useEffect(() => {
//     if (scrollAreaRef.current) {
//       const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
//       if (scrollElement) {
//         scrollElement.scrollTop = scrollElement.scrollHeight;
//       }
//     }
//   }, [messages, isTyping]);

//   const formatTime = (date: Date) => {
//     return date.toLocaleTimeString('en-US', {
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true
//     });
//   };

//   return (
//     <div className="space-y-6 bg-gray-900 min-h-screen p-4">
//       <Card className="rounded-2xl shadow-2xl h-[600px] flex flex-col bg-gray-800/30 backdrop-blur-lg border border-gray-700/50">
//         <CardHeader className="bg-gradient-to-r from-indigo-700 to-purple-800 text-white p-6 rounded-t-2xl flex-shrink-0">
//           <CardTitle className="text-2xl font-bold flex items-center gap-3">
//             <Bot className="h-7 w-7" />
//             Health Assistant Chat
//           </CardTitle>
//         </CardHeader>

//         <CardContent className="flex-1 flex flex-col p-0">
//           {/* Messages Area */}
//           <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
//             <div className="space-y-4">
//               {messages.map((message) => (
//                 <div
//                   key={message.id}
//                   className={`flex gap-3 ${
//                     message.sender === 'user' ? 'justify-end' : 'justify-start'
//                   }`}
//                 >
//                   {message.sender === 'bot' && (
//                     <Avatar className="w-8 h-8 flex-shrink-0">
//                       <AvatarFallback className="bg-purple-700 text-white">
//                         <Bot className="w-4 h-4" />
//                       </AvatarFallback>
//                     </Avatar>
//                   )}

//                   <div
//                     className={`max-w-[70%] rounded-lg p-3 shadow-md ${
//                       message.sender === 'user'
//                         ? 'bg-purple-700 text-white rounded-br-none'
//                         : 'bg-gray-800/50 text-gray-100 rounded-bl-none backdrop-blur-lg border border-gray-700/50'
//                     }`}
//                   >
//                     <p className="text-sm leading-relaxed">{message.content}</p>
//                     <p className={`text-xs mt-1 ${
//                       message.sender === 'user'
//                         ? 'text-white/70'
//                         : 'text-gray-400'
//                     }`}>
//                       {formatTime(message.timestamp)}
//                     </p>
//                   </div>

//                   {message.sender === 'user' && (
//                     <Avatar className="w-8 h-8 flex-shrink-0">
//                       <AvatarFallback className="bg-gray-700 text-gray-200">
//                         <User className="w-4 h-4" />
//                       </AvatarFallback>
//                     </Avatar>
//                   )}
//                 </div>
//               ))}

//               {/* Typing Indicator */}
//               {isTyping && (
//                 <div className="flex gap-3 justify-start">
//                   <Avatar className="w-8 h-8 flex-shrink-0">
//                     <AvatarFallback className="bg-purple-700 text-white">
//                       <Bot className="w-4 h-4" />
//                     </AvatarFallback>
//                   </Avatar>
//                   <div className="bg-gray-800/50 text-gray-100 rounded-lg p-3 rounded-bl-none backdrop-blur-lg border border-gray-700/50">
//                     <div className="flex gap-1">
//                       <div className="w-2 h-2 bg-purple-700 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
//                       <div className="w-2 h-2 bg-purple-700 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
//                       <div className="w-2 h-2 bg-purple-700 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </ScrollArea>

//           {/* Input Area */}
//           <div className="border-t border-gray-700/50 p-4 flex-shrink-0 bg-gray-800/30 rounded-b-2xl backdrop-blur-lg">
//             <div className="flex gap-2">
//               <Input
//                 value={newMessage}
//                 onChange={(e) => setNewMessage(e.target.value)}
//                 onKeyPress={handleKeyPress}
//                 placeholder="Type your health question here..."
//                 className="flex-1 px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-200 bg-gray-900/50 text-gray-100 placeholder-gray-400"
//                 disabled={isTyping}
//               />
//               <Button
//                 onClick={handleSendMessage}
//                 disabled={!newMessage.trim() || isTyping}
//                 className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg transition-colors duration-200"
//               >
//                 <Send className="h-4 w-4" />
//               </Button>
//             </div>
//             <p className="text-xs text-gray-400 mt-2 text-center">
//               This is a demo chatbot. In production, this would connect to your healthcare system.
//             </p>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

// export default Messaging;



import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { apiUrl } from "../../lib/api";
import {
  CardTitle
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Send, Bot, User, Paperclip, X } from "lucide-react";
import DashboardNavbar from "../Patientnavbar";

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const CHAT_SESSION_KEY = "healthChatSessionId";
const CHAT_MESSAGES_KEY = "healthChatMessages";

const getOrCreateChatSessionId = () => {
  const existingId = sessionStorage.getItem(CHAT_SESSION_KEY);

  if (existingId) {
    return existingId;
  }

  const newId = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  sessionStorage.setItem(CHAT_SESSION_KEY, newId);
  return newId;
};

const getInitialMessages = (): Message[] => {
  const fallbackMessage: Message[] = [
    {
      id: "1",
      content: "Hello! I can book appointments, ask if you have files to upload, and summarize the records already stored for you. I do not diagnose diseases or give treatment plans.",
      sender: 'bot',
      timestamp: new Date()
    }
  ];

  const cachedMessages = sessionStorage.getItem(CHAT_MESSAGES_KEY);

  if (!cachedMessages) {
    return fallbackMessage;
  }

  try {
    const parsedMessages = JSON.parse(cachedMessages) as Array<Omit<Message, 'timestamp'> & { timestamp: string }>;
    return parsedMessages.map((message) => ({
      ...message,
      timestamp: new Date(message.timestamp),
    }));
  } catch (error) {
    console.error('Failed to parse cached chat messages:', error);
    return fallbackMessage;
  }
};

const Messaging = () => {
  const patientId = localStorage.getItem('userId');
  const chatSessionIdRef = useRef<string>(getOrCreateChatSessionId());
  const [messages, setMessages] = useState<Message[]>(getInitialMessages);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [selectedDocument, setSelectedDocument] = useState<File | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = async () => {
    if (!newMessage.trim() && !selectedDocument) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: selectedDocument
        ? `${newMessage || "Please use this document for my appointment."}\nAttached document: ${selectedDocument.name}`
        : newMessage,
      sender: 'user',
      timestamp: new Date()
    };
    const messageText = newMessage || "Please use this document for my appointment.";
    const documentToSend = selectedDocument;

    setMessages(prev => [...prev, userMessage]);
    setNewMessage("");
    setSelectedDocument(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setIsTyping(true);

    try {
      const requestBody = new FormData();
      requestBody.append('prompt', messageText);
      requestBody.append('patientId', patientId || '');
      requestBody.append('sessionId', chatSessionIdRef.current);

      if (documentToSend) {
        requestBody.append('document', documentToSend);
      }

      const res = await axios.post(apiUrl('/chat/chat'), requestBody, {
        headers: { 'x-msp-id': 'Org1MSP' }
      });
      console.log('API response:', res.data);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: res.data.response || "I'm sorry, I didn't understand that.",
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error: any) {
      console.error('API error:', error.response?.data, error.message);
      const botError: Message = {
        id: (Date.now() + 2).toString(),
        content: "An error occurred while fetching the response.",
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botError]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, isTyping]);

  useEffect(() => {
    sessionStorage.setItem(
      CHAT_MESSAGES_KEY,
      JSON.stringify(
        messages.map((message) => ({
          ...message,
          timestamp: message.timestamp.toISOString(),
        }))
      )
    );
  }, [messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (

<div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #050b1a 0%, #0d0d2b 40%, #050b1a 100%)' }}>
     <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)', filter: 'blur(60px)' }} />
      </div>
     <DashboardNavbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <div className="mx-auto flex w-full max-w-5xl px-4 py-6 md:px-6 relative">
      <div className="flex h-[calc(100vh-120px)] min-h-[520px] w-full flex-col">
        <div className="rounded-2xl border border-cyan-400/20 bg-slate-950/60 backdrop-blur-xl px-6 py-5 shadow-xl mb-4 text-white flex-shrink-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Patient Portal</p>
          <CardTitle className="mt-2 text-3xl font-bold flex items-center gap-3">
            <Bot className="h-7 w-7 text-cyan-300" />
            Messaging
          </CardTitle>
          <p className="mt-1 text-sm text-slate-300">Chat with your assistant to manage appointments and summarize your health records.</p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col pt-4">
          <ScrollArea ref={scrollAreaRef} className="min-h-0 flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.sender === 'bot' && (
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className="bg-purple-700 text-white">
                        <Bot className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[70%] rounded-lg p-3 shadow-md ${
                      message.sender === 'user'
                        ? 'bg-purple-700 text-white rounded-br-none'
                        : 'bg-gray-800/50 text-gray-100 rounded-bl-none backdrop-blur-lg border border-gray-700/50'
                    }`}
                  >
                    <p className="whitespace-pre-line text-sm leading-relaxed">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.sender === 'user'
                        ? 'text-white/70'
                        : 'text-gray-400'
                    }`}>
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                  {message.sender === 'user' && (
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className="bg-gray-700 text-gray-200">
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarFallback className="bg-purple-700 text-white">
                      <Bot className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-gray-800/50 text-gray-100 rounded-lg p-3 rounded-bl-none backdrop-blur-lg border border-gray-700/50">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-purple-700 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                      <div className="w-2 h-2 bg-purple-700 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-purple-700 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="border-t border-gray-700/50 p-4 flex-shrink-0 bg-transparent backdrop-blur-lg">
            {selectedDocument && (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-sm text-cyan-100">
                <span className="truncate">Attached: {selectedDocument.name}</span>
                <Button
                  type="button"
                  onClick={() => {
                    setSelectedDocument(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="h-7 w-7 shrink-0 rounded-lg bg-transparent p-0 text-cyan-100 hover:bg-cyan-900/60"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(event) => setSelectedDocument(event.target.files?.[0] || null)}
              />
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isTyping}
                className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your health question or appointment request here..."
                className="flex-1 px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-200 bg-gray-900/50 text-gray-100 placeholder-gray-400"
                disabled={isTyping}
              />
              <Button
                onClick={handleSendMessage}
                disabled={(!newMessage.trim() && !selectedDocument) || isTyping}
                className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg transition-colors duration-200"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">
              This assistant can book pending appointments with optional document uploads. It does not diagnose or provide treatment plans.
            </p>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Messaging;


