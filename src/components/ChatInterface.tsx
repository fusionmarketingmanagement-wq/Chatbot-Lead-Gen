import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, ArrowRight, RefreshCw, Send, CheckCircle2, Building2, DollarSign, AlertTriangle, HelpCircle } from "lucide-react";
import { ChatMessage, Lead } from "../types";

interface ChatInterfaceProps {
  onLeadSubmitted: (newLead: Lead) => void;
}

const COMPANY_SIZE_OPTIONS = [
  "Just me (1)",
  "2 - 10 employees",
  "11 - 50 employees",
  "51 - 200 employees",
  "201+ employees"
];

const BUDGET_OPTIONS = [
  "Under $10,000",
  "$10,000 - $50,000",
  "$50,000 - $100,000",
  "$100,000+"
];

const CHALLENGE_CHIPS = [
  "Scaling Lead Acquisition",
  "Process Automation",
  "System Consolidation",
  "Talent & Hiring Constraints",
  "Digital Transformation",
  "Legacy Software Upgrades"
];

export default function ChatInterface({ onLeadSubmitted }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentStep, setCurrentStep] = useState<"companySize" | "budget" | "challenges" | "confirming" | "completed">("companySize");
  const [isTyping, setIsTyping] = useState(false);
  const [inputText, setInputText] = useState("");
  
  // Accumulated data
  const [companySize, setCompanySize] = useState("");
  const [budget, setBudget] = useState("");
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>([]);
  const [customChallengeText, setCustomChallengeText] = useState("");
  
  // Submit states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedLeadData, setSubmittedLeadData] = useState<Lead | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message
  useEffect(() => {
    resetChat();
  }, []);

  // Auto scroll to bottom when messages or typing indicators load
  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const resetChat = () => {
    const welcomeMsg: ChatMessage = {
      id: "msg-welcome",
      sender: "bot",
      text: "Hello! I'm your digital representative. Let's do a quick consultation. To start, what is your company's current staff size?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      inputType: "companySize"
    };

    setMessages([welcomeMsg]);
    setCurrentStep("companySize");
    setCompanySize("");
    setBudget("");
    setSelectedChallenges([]);
    setCustomChallengeText("");
    setInputText("");
    setIsTyping(false);
    setIsSubmitting(false);
    setSubmitError("");
    setSubmittedLeadData(null);
  };

  const addBotMessage = (text: string, inputType: ChatMessage["inputType"] = "none") => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: "bot",
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          inputType
        }
      ]);
    }, 1000);
  };

  const handleCompanySizeSelect = (option: string) => {
    setCompanySize(option);
    
    // Add user response to chat
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: option,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setCurrentStep("budget");
    
    // Add subsequent bot message asking about budget
    addBotMessage(
      `Perfect, thank you! Next, what is your estimated budget or annual financial allocation for your project/needs?`,
      "budget"
    );
  };

  const handleBudgetSelect = (option: string) => {
    setBudget(option);
    
    // Add user response to chat
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: option,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setCurrentStep("challenges");
    
    // Add subsequent bot message asking about challenges
    addBotMessage(
      `Understood. Lastly, what are the primary commercial or strategic challenges your company is looking to solve? Feel free to select key areas or elaborate below.`,
      "challenges"
    );
  };

  const toggleChallengeChip = (challenge: string) => {
    setSelectedChallenges(prev =>
      prev.includes(challenge)
        ? prev.filter(c => c !== challenge)
        : [...prev, challenge]
    );
  };

  const handleChallengesSubmit = () => {
    // Collect all challenge inputs
    const mergedChallengesList = [...selectedChallenges];
    if (customChallengeText.trim()) {
      mergedChallengesList.push(customChallengeText.trim());
    }

    if (mergedChallengesList.length === 0) {
      // Must give at least one challenge
      setSubmitError("Please choose at least one option or type in your custom challenge.");
      return;
    }

    setSubmitError("");
    const formattedChallenges = mergedChallengesList.join(", ");
    
    // Add user message to chat log
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: formattedChallenges,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setCurrentStep("confirming");
    
    submitLeadToBackend(formattedChallenges);
  };

  const submitLeadToBackend = async (finalChallenges: string) => {
    setIsSubmitting(true);
    
    // Simulate real database delays
    setTimeout(async () => {
      try {
        const response = await fetch("/api/submit-lead", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            companySize,
            budget,
            challenges: finalChallenges,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to submit details. Please try again.");
        }

        const result = await response.json();
        
        if (result.success) {
          setSubmittedLeadData(result.lead);
          onLeadSubmitted(result.lead);
          setCurrentStep("completed");
          
          setMessages(prev => [
            ...prev,
            {
              id: `bot-success-${Date.now()}`,
              sender: "bot",
              text: "Fantastic! We have successfully received all of your consultation responses. Our strategy team will analyze your requirements and follow up with a tailored proposal.",
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              inputType: "none"
            }
          ]);
        } else {
          throw new Error(result.error || "An unexpected error occurred.");
        }
      } catch (error: any) {
        setSubmitError(error.message || "Failed to submit consultation details.");
        setCurrentStep("challenges"); // revert so they can retry
      } finally {
        setIsSubmitting(false);
      }
    }, 1200);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const value = inputText.trim();
    setInputText("");

    if (currentStep === "companySize") {
      handleCompanySizeSelect(value);
    } else if (currentStep === "budget") {
      handleBudgetSelect(value);
    } else if (currentStep === "challenges") {
      setCustomChallengeText(value);
      // Wait for user to tap 'Confirm Challenges' submit button in UI for multi-select
    }
  };

  return (
    <div className="flex flex-col h-[540px] bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden" id="chatbot-container">
      {/* Bot Header */}
      <div className="flex items-center justify-between px-6 py-5 bg-slate-900 text-white" id="chatbot-header">
        <div className="flex items-center space-x-3.5">
          <div className="relative">
            <div className="w-10 h-10 border border-white/20 flex items-center justify-center bg-white/5 text-white rounded-none">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border border-slate-900 rounded-full"></span>
          </div>
          <div>
            <h3 className="font-serif italic font-medium tracking-wide text-sm text-slate-100">Consultation Assistant</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans font-medium">Online &bull; Ready</p>
          </div>
        </div>
        <button
          onClick={resetChat}
          className="p-1.5 px-3 text-[10px] uppercase tracking-wider font-sans font-semibold text-slate-350 hover:text-white border border-slate-700 hover:border-slate-550 rounded-none bg-slate-800 transition-all flex items-center gap-1.5 cursor-pointer"
          id="btn-restart"
          title="Restart Conversation"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Restart</span>
        </button>
      </div>

      {/* Messages Scrolling Arena */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40 chatbot-scroll" id="chatbot-messages-viewport">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-none px-4 py-3 text-sm shadow-none border ${
                  msg.sender === "user"
                    ? "bg-slate-900 border-slate-950 text-slate-50"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                <div className="leading-relaxed whitespace-pre-line">{msg.text}</div>
                <div className="mt-1 text-[9px] text-right font-mono opacity-50 uppercase tracking-wider">
                  {msg.timestamp}
                </div>
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
              id="typing-indicator"
            >
              <div className="bg-white border border-slate-250 rounded-none px-4 py-3.5 shadow-none flex items-center space-x-1">
                <div className="w-1.5 h-1.5 bg-indigo-600 rounded-none animate-dots-1"></div>
                <div className="w-1.5 h-1.5 bg-indigo-600 rounded-none animate-dots-2"></div>
                <div className="w-1.5 h-1.5 bg-indigo-600 rounded-none animate-dots-3"></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={listEndRef} />
      </div>

      {/* Dynamic Interaction Panel */}
      <div className="border-t border-slate-100 bg-white p-5" id="chatbot-interaction-panel">
        <AnimatePresence mode="wait">
          {/* STEP 1: Company Size Input */}
          {currentStep === "companySize" && !isTyping && (
            <motion.div
              key="step-company-size"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
               <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-indigo-600 font-bold">Step 1 of 3</p>
                  <h4 className="text-sm font-semibold text-slate-850">Company Profile</h4>
                </div>
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-indigo-600"></div>
                  <div className="w-1.5 h-1.5 bg-slate-200"></div>
                  <div className="w-1.5 h-1.5 bg-slate-200"></div>
                </div>
              </div>

              <p className="text-[11px] font-sans font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                Select staff size
              </p>
              <div className="grid grid-cols-2 gap-2" id="company-size-options">
                {COMPANY_SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleCompanySizeSelect(opt)}
                    className="h-12 border border-slate-200 flex items-center justify-center text-[11px] hover:border-indigo-600 hover:text-indigo-600 hover:bg-indigo-50/10 transition-all bg-slate-50/40 cursor-pointer text-slate-800 rounded-none text-center px-1 font-medium font-sans"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              
              <form onSubmit={handleTextSubmit} className="flex gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Or enter custom size..."
                  className="flex-1 px-3 py-2 text-xs rounded-none border border-slate-250 focus:outline-none focus:border-slate-900 focus:ring-0 transition-colors font-sans"
                />
                <button type="submit" className="p-2 rounded-none bg-slate-950 text-white hover:bg-indigo-600 transition-colors cursor-pointer">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}

          {/* STEP 2: Budget Input */}
          {currentStep === "budget" && !isTyping && (
            <motion.div
              key="step-budget"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-indigo-600 font-bold">Step 2 of 3</p>
                  <h4 className="text-sm font-semibold text-slate-850">Budget Range</h4>
                </div>
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-slate-200"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-600"></div>
                  <div className="w-1.5 h-1.5 bg-slate-200"></div>
                </div>
              </div>

              <p className="text-[11px] font-sans font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-indigo-500" />
                Select project budget range
              </p>
              <div className="grid grid-cols-2 gap-2" id="budget-options">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleBudgetSelect(opt)}
                    className="h-12 border border-slate-200 flex items-center justify-center text-[11px] hover:border-indigo-600 hover:text-indigo-600 hover:bg-indigo-50/10 transition-all bg-slate-50/40 cursor-pointer text-slate-800 rounded-none text-center px-1 font-semibold font-sans"
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleTextSubmit} className="flex gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Or enter custom details..."
                  className="flex-1 px-3 py-2 text-xs rounded-none border border-slate-250 focus:outline-none focus:border-slate-900 focus:ring-0 transition-colors font-sans"
                />
                <button type="submit" className="p-2 rounded-none bg-slate-950 text-white hover:bg-indigo-600 transition-colors cursor-pointer">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}

          {/* STEP 3: Challenges Input */}
          {currentStep === "challenges" && !isTyping && (
            <motion.div
              key="step-challenges"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-indigo-600 font-bold">Step 3 of 3</p>
                  <h4 className="text-sm font-semibold text-slate-850">Primary Challenges</h4>
                </div>
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-slate-200"></div>
                  <div className="w-1.5 h-1.5 bg-slate-200"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-600"></div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-[11px] font-sans font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                  Select main challenges
                </p>
                <span className="text-[9px] font-sans text-slate-400 font-medium block">Select multiple if applicable</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-[72px] overflow-y-auto chatbot-scroll" id="challenge-chips-list">
                {CHALLENGE_CHIPS.map((chip) => {
                  const isSelected = selectedChallenges.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => toggleChallengeChip(chip)}
                      className={`px-3 py-1.5 text-[10px] font-sans uppercase tracking-wider rounded-none border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-600 text-white font-semibold"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>

              {/* Elaborated custom text field */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <textarea
                  value={customChallengeText}
                  onChange={(e) => setCustomChallengeText(e.target.value)}
                  placeholder="Tell us more about your specific goals or challenges here (optional)..."
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-none border border-slate-250 focus:outline-none focus:border-slate-900 focus:ring-0 transition-colors resize-none font-sans"
                  id="custom-challenges-textarea"
                />
                
                {submitError && (
                  <div className="text-[11px] text-red-500 flex items-center gap-1" id="challenges-validation-alert">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleChallengesSubmit}
                    className="px-5 py-2.5 text-xs uppercase tracking-wider font-semibold rounded-none bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-2 transition-all cursor-pointer font-sans"
                    id="submit-challenges-btn"
                  >
                    <span>Submit Consultation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Confirming/Submitting Data */}
          {currentStep === "confirming" && (
            <motion.div
              key="step-confirming"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-6 text-center space-y-3"
              id="confirming-state-container"
            >
              <div className="relative">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-none animate-spin"></div>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800 uppercase tracking-wider">Submitting responses...</p>
              </div>
            </motion.div>
          )}

          {/* STEP 5: Submission Completed (Receipt Card) */}
          {currentStep === "completed" && submittedLeadData && (
            <motion.div
              key="step-completed"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3.5"
              id="success-receipt-card"
            >
              <div className="flex items-center space-x-2.5 text-slate-800 p-3 bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Consultation Submitted Successfully</h4>
                  <p className="text-[10px] text-slate-500 font-sans">Thank you for sharing your project needs.</p>
                </div>
              </div>

              <div className="bg-slate-50 px-4 py-3.5 rounded-none border border-slate-200 text-[11px] space-y-2 font-sans">
                <div className="flex justify-between border-b border-slate-200 pb-1.5">
                  <span className="text-slate-400 font-medium">STAFF SIZE</span>
                  <span className="font-semibold text-slate-800">{submittedLeadData.companySize}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-1.5">
                  <span className="text-slate-400 font-medium">BUDGET RANGE</span>
                  <span className="font-semibold text-slate-800">{submittedLeadData.budget}</span>
                </div>
                <div className="pt-0.5">
                  <span className="text-slate-400 font-medium block mb-1">CHALLENGES LISTED</span>
                  <span className="text-slate-600 italic block leading-relaxed bg-white border border-slate-200 p-2.5 rounded-none max-h-16 overflow-y-auto chatbot-scroll">
                    "{submittedLeadData.challenges}"
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetChat}
                className="w-full py-3 text-xs uppercase tracking-wider font-bold rounded-none bg-slate-900 border border-slate-900 hover:bg-indigo-600 hover:border-indigo-600 text-white flex items-center justify-center gap-1.5 transition-all shadow-none cursor-pointer font-sans"
                id="btn-restart-from-success"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Begin New Intake</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
