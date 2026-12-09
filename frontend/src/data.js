export const suggestions = [
    {
      icon: "calendar",
      question: "How many paid leaves do employees get?",
    },
    {
      icon: "laptop",
      question: "What are the company's password requirements?",
    },
    {
      icon: "receipt",
      question: "What home office stipend am I eligible for?",
    },
    {
      icon: "heart",
      question: "How does the parental leave policy work?",
    },
];
  

  
export function makeUserMessage(content) {
    return {
      id: `user-${Date.now()}`,
      role: "user",
      content,
    };
}
  
export function makeAssistantMessage(content) {
    return {
      id: `assistant-${Date.now()}`,
      role: "assistant",
      content,
    };
}
  

  