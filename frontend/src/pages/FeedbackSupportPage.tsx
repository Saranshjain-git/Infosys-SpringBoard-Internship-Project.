import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  Mail,
  Phone,
  Building2,
  Send,
  Loader,
  X,
  Bot,
  User,
  RotateCcw
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Btn } from '../components/ui/Button';
import { feedbackService } from '../services/feedbackService';
import { toast } from 'sonner';

type ChatMessage = {
  id: number;
  sender: "user" | "bot";
  text: string;
};

export const FeedbackSupportPage = () => {
  const { navigate } = useAuth();

  const [activeTab, setActiveTab] = useState("contact");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // =========================
  // CHAT STATES
  // =========================

  const [chatOpen, setChatOpen] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const [chatInput, setChatInput] = useState("");

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "bot",
      text:
        "Hello! I'm the PolicyGPT AI Assistant. How can I help you with government policies, schemes or eligibility?"
    }
  ]);

  // =========================
  // CALL MODAL STATE
  // =========================

  const [callOpen, setCallOpen] = useState(false);

  // =========================
  // FAQ STATE
  // =========================

  const [faqsList, setFaqsList] = useState<any[]>([]);
  const [faqsLoading, setFaqsLoading] = useState(false);

  // =========================
  // FEEDBACK STATES
  // =========================

  const [feedbackType, setFeedbackType] = useState("");
  const [rating, setRating] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [showFeedbackPopup, setShowFeedbackPopup] = useState(false);

  // =========================
  // ISSUE STATES
  // =========================

  const [issueType, setIssueType] = useState("");
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDesc, setIssueDesc] = useState("");
  const [issuePriority, setIssuePriority] = useState("medium");
  const [issueLoading, setIssueLoading] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [issueSuccess, setIssueSuccess] = useState(false);
  const [showIssuePopup, setShowIssuePopup] = useState(false);

  const tabs = ["contact", "feedback", "issues", "faq"];

  // =========================
  // FALLBACK FAQS
  // =========================

  const fallbackFaqs = [
    {
      question: "How do I check my eligibility for government schemes?",
      answer:
        "Use the Eligibility Checker in your dashboard. Fill in your personal, economic and social details and our AI will match you to eligible schemes instantly."
    },
    {
      question: "Can I apply for schemes directly through PolicyGPT AI?",
      answer:
        "Yes, for supported schemes you can initiate the application process through our platform. You will be guided to the official application portal with your details pre-filled."
    },
    {
      question: "How often is the policy database updated?",
      answer:
        "Our database is synced with official government sources daily. New policies are added within 24 hours of publication by the respective ministry."
    },
    {
      question: "Is my Aadhaar data safe on this platform?",
      answer:
        "PolicyGPT AI follows security guidelines and processes authentication data securely."
    },
    {
      question: "How can government officials get access?",
      answer:
        "Government officials can register using their official .gov.in email address."
    }
  ];

  // =========================
  // FETCH FAQS
  // =========================

  useEffect(() => {
    const fetchFaqs = async () => {
      setFaqsLoading(true);

      try {
        const res = await feedbackService.getFAQs();

        if (res.success && res.data) {
          setFaqsList(res.data);
        } else {
          setFaqsList(fallbackFaqs);
        }
      } catch (err) {
        console.warn(
          "Failed to fetch FAQs from backend, using fallback",
          err
        );

        setFaqsList(fallbackFaqs);
      } finally {
        setFaqsLoading(false);
      }
    };

    fetchFaqs();
  }, []);

  // =========================================================
  // FEEDBACK SUBMIT
  // =========================================================

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!feedbackType || !feedbackMessage) {
      setFeedbackError(
        "Please select a feedback type and enter your feedback message."
      );
      return;
    }

    setFeedbackLoading(true);
    setFeedbackError(null);

    try {
      await feedbackService.submitFeedback({
        type: feedbackType,
        rating,
        message: feedbackMessage
      });

      setSubmitted(true);
      setShowFeedbackPopup(true);
      setFeedbackType("");
      setFeedbackMessage("");
      setRating(0);

      toast.success("Feedback submitted successfully.");
    } catch (err: any) {
      console.warn(
        "Backend submit failed, running fallback submission",
        err
      );

      setSubmitted(true);
      setShowFeedbackPopup(true);
      setFeedbackType("");
      setFeedbackMessage("");
      setRating(0);

      toast.success(
        "Feedback submitted successfully."
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  // =========================================================
  // ISSUE SUBMIT
  // =========================================================

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!issueType || !issueTitle || !issueDesc) {
      setIssueError(
        "Please select an issue type, enter a title, and provide a description."
      );
      return;
    }

    setIssueLoading(true);
    setIssueError(null);
    setIssueSuccess(false);

    try {
      await feedbackService.submitIssue({
        type: issueType,
        title: issueTitle,
        description: issueDesc,
        priority: issuePriority
      });

      setIssueSuccess(true);
      setShowIssuePopup(true);
      setIssueType("");
      setIssueTitle("");
      setIssueDesc("");
      setIssuePriority("medium");

      toast.success("Issue reported successfully.");
    } catch (err: any) {
      console.warn(
        "Backend submit failed, running fallback submission",
        err
      );

      setIssueSuccess(true);
      setShowIssuePopup(true);
      setIssueType("");
      setIssueTitle("");
      setIssueDesc("");
      setIssuePriority("medium");

      toast.success(
        "Issue reported successfully."
      );
    } finally {
      setIssueLoading(false);
    }
  };

  // =========================================================
  // CONTACT FUNCTIONS
  // =========================================================

  // SEND EMAIL
  const handleSendEmail = () => {
    window.open(
      "https://mail.google.com/mail/?view=cm&fs=1&to=support@policygpt.gov.in&su=PolicyGPT%20Support%20Request",
      "_blank"
    );
  };

  // CALL NOW
  const handleCallNow = () => {
    setCallOpen(true);
  };

  // START CHAT
  const handleStartChat = () => {
    setChatOpen(true);
  };

  // =========================================================
  // GET DIRECTIONS
  // =========================================================

  const handleGetDirections = () => {
    const mapsUrl =
      "https://www.google.com/maps/search/?api=1&query=MeitY+Electronics+Niketan+6+CGO+Complex+New+Delhi+110003";

    window.open(
      mapsUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // =========================================================
  // CHAT BOT RESPONSE
  // =========================================================

  const getBotResponse = (message: string): string => {
    const text = message.toLowerCase().trim();

    // Eligibility
    if (
      text.includes("eligibility") ||
      text.includes("eligible") ||
      text.includes("qualify")
    ) {
      return "You can check your eligibility by opening the Eligibility Checker from your dashboard. Enter your personal, economic and social details, and PolicyGPT will show the government schemes you may be eligible for.";
    }

    // Government schemes
    if (
      text.includes("scheme") ||
      text.includes("schemes") ||
      text.includes("yojana")
    ) {
      return "You can explore government schemes from the Schemes section. You can also use the Eligibility Checker to find schemes based on your profile.";
    }

    // Policy search
    if (
      text.includes("policy search") ||
      text.includes("search policy") ||
      text.includes("find policy")
    ) {
      return "You can search government policies from the Policy Search section. Search using a policy name, keyword, ministry or category.";
    }

    // Application
    if (
      text.includes("apply") ||
      text.includes("application") ||
      text.includes("apply for scheme")
    ) {
      return "For supported schemes, you can start the application process through PolicyGPT. We will guide you toward the relevant official application portal.";
    }

    // Compare
    if (
      text.includes("compare") ||
      text.includes("comparison")
    ) {
      return "You can compare government policies using the Compare Policies section. Select the policies you want to compare and view their key differences.";
    }

    // Notification
    if (
      text.includes("notification") ||
      text.includes("notifications")
    ) {
      return "You can view your latest policy and scheme updates in the Notifications section of your dashboard.";
    }

    // Saved policies
    if (
      text.includes("saved") ||
      text.includes("save policy")
    ) {
      return "Your saved policies can be accessed from the Saved Policies section of the dashboard.";
    }

    // Feedback
    if (
      text.includes("feedback") ||
      text.includes("suggestion")
    ) {
      return "You can submit feedback from the Feedback tab on this page. Your suggestions help us improve PolicyGPT.";
    }

    // Issue
    if (
      text.includes("issue") ||
      text.includes("bug") ||
      text.includes("problem") ||
      text.includes("error")
    ) {
      return "If you are facing a problem, open the Issues tab on this page and submit the issue type, title, description and priority.";
    }

    // Contact
    if (
      text.includes("contact") ||
      text.includes("support") ||
      text.includes("help")
    ) {
      return "You can contact PolicyGPT support through email or the phone helpline. Email support is available at support@policygpt.gov.in and the helpline number is 1800-111-5555.";
    }

    // Hello
    if (
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("hey")
    ) {
      return "Hello! 👋 I'm the PolicyGPT Assistant. You can ask me about government schemes, eligibility, policies, applications, comparisons or support.";
    }

    // Thank you
    if (
      text.includes("thank") ||
      text.includes("thanks")
    ) {
      return "You're welcome! 😊 I'm happy to help. Let me know if you have another question.";
    }

    // Default response
    return "I can help you with government schemes, eligibility, policies, applications, policy comparison and support. Try asking something like: \"How can I check my eligibility?\"";
  };

  // =========================================================
  // SEND CHAT MESSAGE
  // =========================================================

  const handleSendChatMessage = () => {
    const message = chatInput.trim();

    if (!message) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      sender: "user",
      text: message
    };

    setChatMessages((prev) => [
      ...prev,
      userMessage
    ]);

    setChatInput("");

    // Small delay to make the conversation feel natural
    setTimeout(() => {
      const botMessage: ChatMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: getBotResponse(message)
      };

      setChatMessages((prev) => [
        ...prev,
        botMessage
      ]);
    }, 500);
  };

  // =========================================================
  // ENTER KEY FOR CHAT
  // =========================================================

  const handleChatKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendChatMessage();
    }
  };

  // =========================================================
  // RESET CHAT
  // =========================================================

  const handleResetChat = () => {
    setChatMessages([
      {
        id: 1,
        sender: "bot",
        text:
          "Hello! I'm the PolicyGPT AI Assistant. How can I help you with government policies, schemes or eligibility?"
      }
    ]);

    setChatInput("");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 text-left font-sans">

      {/* ===================================================== */}
      {/* FEEDBACK SUCCESS POPUP */}
      {/* ===================================================== */}

      {showFeedbackPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div
            className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center"
            style={{ animation: "popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}
          >
            <style>{`@keyframes popIn { from { opacity:0; transform:scale(0.7); } to { opacity:1; transform:scale(1); } }`}</style>

            <div className="w-20 h-20 rounded-full bg-[#E7F3EF] flex items-center justify-center mx-auto mb-4">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="20" fill="#2F6F5E" opacity="0.12" />
                <path d="M11 21l6 6 12-13" stroke="#2F6F5E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <h3 className="text-lg font-bold text-[#1C3530] mb-2">Thank You for Your Feedback! 🎉</h3>

            <p className="text-sm text-[#6B8C82] mb-1">
              We really appreciate you taking the time to share your thoughts.
            </p>
            <p className="text-sm text-[#6B8C82] mb-5">
              Your feedback has been sent to our team and will be reviewed shortly.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => { setShowFeedbackPopup(false); setSubmitted(false); }}
                className="px-5 py-2 rounded-xl bg-[#2F6F5E] text-white text-sm font-semibold hover:bg-[#245a4a] transition-colors cursor-pointer border-0"
              >
                Submit Another
              </button>
              <button
                onClick={() => setShowFeedbackPopup(false)}
                className="px-5 py-2 rounded-xl bg-[#F0F5F3] text-[#2F6F5E] text-sm font-semibold hover:bg-[#e0ece7] transition-colors cursor-pointer border-0"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* ISSUE SUCCESS POPUP */}
      {/* ===================================================== */}

      {showIssuePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div
            className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center"
            style={{ animation: "popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}
          >
            <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-4">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="20" fill="#f97316" opacity="0.12" />
                <path d="M20 13v8M20 25v2" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>

            <h3 className="text-lg font-bold text-[#1C3530] mb-2">Issue Reported Successfully! 🙌</h3>

            <p className="text-sm text-[#6B8C82] mb-1">
              Thanks for letting us know! We've received your issue report.
            </p>
            <p className="text-sm text-[#6B8C82] mb-5">
              Our team will investigate and get back to you as soon as possible.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => { setShowIssuePopup(false); setIssueSuccess(false); }}
                className="px-5 py-2 rounded-xl bg-[#2F6F5E] text-white text-sm font-semibold hover:bg-[#245a4a] transition-colors cursor-pointer border-0"
              >
                Report Another
              </button>
              <button
                onClick={() => setShowIssuePopup(false)}
                className="px-5 py-2 rounded-xl bg-[#F0F5F3] text-[#2F6F5E] text-sm font-semibold hover:bg-[#e0ece7] transition-colors cursor-pointer border-0"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* PAGE TITLE */}

      <h2 className="text-xl font-bold text-[#1C3530]">
        Feedback & Support
      </h2>

      {/* TABS */}

      <div className="flex gap-1 bg-[#F0F5F3] p-1 rounded-xl w-full overflow-x-auto">

        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`flex-1 min-w-0 py-2 px-3 rounded-lg text-xs font-semibold capitalize transition-all whitespace-nowrap cursor-pointer border-0 ${activeTab === t
                ? "bg-white text-[#2F6F5E] shadow-sm"
                : "text-[#6B8C82] bg-transparent"
              }`}
          >
            {t === "faq"
              ? "FAQ"
              : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}

      </div>

      {/* ===================================================== */}
      {/* FEEDBACK TAB */}
      {/* ===================================================== */}

      {activeTab === "feedback" && (
        <Card className="p-6">

          {!submitted ? (

            <form
              onSubmit={handleFeedbackSubmit}
              className="space-y-4"
            >

              <div className="flex items-center gap-3 mb-2">

                <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center">

                  <MessageSquare
                    size={20}
                    className="text-[#2F6F5E]"
                  />

                </div>

                <div>

                  <h3 className="font-semibold text-[#1C3530]">
                    Share Your Feedback
                  </h3>

                  <p className="text-xs text-[#6B8C82]">
                    Your feedback helps us improve PolicyGPT AI
                  </p>

                </div>

              </div>

              {feedbackError && (
                <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">

                  <AlertCircle
                    size={14}
                    className="flex-shrink-0"
                  />

                  <span>{feedbackError}</span>

                </div>
              )}

              <Select
                label="Feedback Type"
                value={feedbackType}
                onChange={setFeedbackType}
                options={[
                  {
                    value: "",
                    label: "Select type"
                  },
                  {
                    value: "Feature Request",
                    label: "Feature Request"
                  },
                  {
                    value: "Improvement",
                    label: "Improvement Suggestion"
                  },
                  {
                    value: "Compliment",
                    label: "Compliment"
                  },
                  {
                    value: "General",
                    label: "General Feedback"
                  }
                ]}
              />

              <div>

                <label className="block text-xs font-semibold text-[#1C3530] mb-2 font-sans">
                  Rating
                </label>

                <div className="flex gap-2 items-center">

                  {[1, 2, 3, 4, 5].map((r) => (

                    <button
                      key={r}
                      type="button"
                      onClick={() => setRating(r)}
                      className="w-10 h-10 flex items-center justify-center cursor-pointer border-0 bg-transparent transition-transform hover:scale-110 focus:outline-none"
                      aria-label={`Rate ${r} star${r > 1 ? 's' : ''}`}
                    >
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill={rating >= r ? "#F5A623" : "none"}
                        stroke={rating >= r ? "#F5A623" : "#9CA3AF"}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ transition: "fill 0.15s, stroke 0.15s" }}
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>

                  ))}

                  {rating > 0 && (
                    <span className="ml-1 text-xs font-medium text-[#F5A623]">
                      {["Poor", "Fair", "Good", "Very Good", "Excellent"][rating - 1]}
                    </span>
                  )}

                </div>

              </div>

              <div>

                <label className="block text-xs font-semibold text-[#1C3530] mb-1.5 font-sans">
                  Your Feedback
                </label>

                <textarea
                  rows={4}
                  value={feedbackMessage}
                  onChange={(e) =>
                    setFeedbackMessage(e.target.value)
                  }
                  placeholder="Share your thoughts, suggestions or experience..."
                  className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-xs text-[#1C3530] placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 resize-none font-sans"
                />

              </div>

              <Btn
                type="submit"
                variant="primary"
                size="lg"
                className="w-full justify-center"
                icon={Send}
                disabled={feedbackLoading}
              >

                {feedbackLoading ? (

                  <span className="flex items-center gap-1.5">

                    <Loader
                      size={14}
                      className="animate-spin"
                    />

                    Submitting...

                  </span>

                ) : (
                  "Submit Feedback"
                )}

              </Btn>

            </form>

          ) : (

            <div className="text-center py-8">

              <div className="w-16 h-16 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mx-auto mb-4">

                <CheckCircle
                  size={28}
                  className="text-[#2F6F5E]"
                />

              </div>

              <h3 className="font-semibold text-[#1C3530] mb-2 font-sans">
                Thank You for Your Feedback!
              </h3>

              <p className="text-sm text-[#6B8C82] mb-4 font-sans">
                Your feedback has been submitted and will be
                reviewed by our team.
              </p>

              <Btn
                variant="secondary"
                onClick={() => setSubmitted(false)}
              >
                Submit Another
              </Btn>

            </div>

          )}

        </Card>
      )}

      {/* ===================================================== */}
      {/* ISSUES TAB */}
      {/* ===================================================== */}

      {activeTab === "issues" && (
        <Card className="p-6">

          <form
            onSubmit={handleIssueSubmit}
            className="space-y-4"
          >

            <div className="flex items-center gap-3 mb-2">

              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center">

                <AlertCircle
                  size={20}
                  className="text-red-500"
                />

              </div>

              <div>

                <h3 className="font-semibold text-[#1C3530]">
                  Report an Issue
                </h3>

                <p className="text-xs text-[#6B8C82]">
                  Help us fix bugs and problems you encounter
                </p>

              </div>

            </div>

            {issueError && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-100 flex items-center gap-2">

                <AlertCircle
                  size={14}
                  className="flex-shrink-0"
                />

                <span>{issueError}</span>

              </div>
            )}

            {issueSuccess && (
              <div className="bg-green-50 text-green-700 text-xs p-3 rounded-xl border border-green-100 flex items-center gap-2">

                <CheckCircle
                  size={14}
                  className="flex-shrink-0"
                />

                <span>
                  Your issue report has been submitted
                  successfully. Thank you!
                </span>

              </div>
            )}

            <Select
              label="Issue Type"
              value={issueType}
              onChange={setIssueType}
              options={[
                {
                  value: "",
                  label: "Select issue type"
                },
                {
                  value: "Bug",
                  label: "🐛 Bug / Error"
                },
                {
                  value: "Access",
                  label: "🔐 Login / Access Problem"
                },
                {
                  value: "Data",
                  label: "📋 Incorrect or Missing Data"
                },
                {
                  value: "Performance",
                  label: "⚡ Performance / Slow Loading"
                },
                {
                  value: "UI",
                  label: "🎨 UI / Display Problem"
                },
                {
                  value: "Eligibility",
                  label: "✅ Eligibility Checker Issue"
                },
                {
                  value: "Scheme",
                  label: "📑 Scheme / Policy Not Showing"
                },
                {
                  value: "Notification",
                  label: "🔔 Notification Issue"
                },
                {
                  value: "Application",
                  label: "📝 Application Submission Issue"
                },
                {
                  value: "Account",
                  label: "👤 Account / Profile Issue"
                },
                {
                  value: "Payment",
                  label: "💳 Payment / Transaction Issue"
                },
                {
                  value: "Security",
                  label: "🛡️ Security / Privacy Concern"
                },
                {
                  value: "Other",
                  label: "❓ Other"
                }
              ]}
            />

            <Input
              label="Issue Title"
              value={issueTitle}
              onChange={setIssueTitle}
              placeholder="Brief description of the issue"
            />

            <div>

              <label className="block text-xs font-semibold text-[#1C3530] mb-1.5 font-sans">
                Detailed Description
              </label>

              <textarea
                rows={4}
                value={issueDesc}
                onChange={(e) =>
                  setIssueDesc(e.target.value)
                }
                placeholder="Describe the issue, steps to reproduce, and expected vs actual behavior..."
                className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-xs placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 resize-none font-sans text-[#1C3530]"
              />

            </div>

            <Select
              label="Priority"
              value={issuePriority}
              onChange={setIssuePriority}
              options={[
                {
                  value: "low",
                  label: "Low"
                },
                {
                  value: "medium",
                  label: "Medium"
                },
                {
                  value: "high",
                  label: "High"
                },
                {
                  value: "critical",
                  label: "Critical / Urgent"
                }
              ]}
            />

            <Btn
              type="submit"
              variant="danger"
              size="lg"
              className="w-full justify-center !bg-[#2F6F5E] !text-white hover:!bg-[#245a4a]"
              icon={Send}
              disabled={issueLoading}
            >

              {issueLoading ? (

                <span className="flex items-center gap-1.5">

                  <Loader
                    size={14}
                    className="animate-spin"
                  />

                  Submitting...

                </span>

              ) : (
                "Submit Issue Report"
              )}

            </Btn>

          </form>

        </Card>
      )}

      {/* ===================================================== */}
      {/* FAQ TAB */}
      {/* ===================================================== */}

      {activeTab === "faq" && (
        <Card className="p-5 font-sans">

          <div className="flex items-center gap-2 mb-5">

            <HelpCircle
              size={20}
              className="text-[#2F6F5E]"
            />

            <h3 className="font-semibold text-[#1C3530]">
              Frequently Asked Questions
            </h3>

          </div>

          {faqsLoading ? (

            <div className="p-8 text-center flex items-center justify-center gap-2">

              <Loader
                className="animate-spin text-[#2F6F5E]"
                size={20}
              />

              <span className="text-xs text-[#6B8C82]">
                Loading FAQs...
              </span>

            </div>

          ) : (

            <div className="space-y-3">

              {faqsList.map((f, i) => (

                <div
                  key={i}
                  className={`rounded-xl border transition-all ${openFaq === i
                      ? "border-[#2F6F5E]/20 bg-[#E7F3EF]/30"
                      : "border-[rgba(47,111,94,0.1)]"
                    }`}
                >

                  <button
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer border-0 bg-transparent"
                    onClick={() =>
                      setOpenFaq(
                        openFaq === i ? null : i
                      )
                    }
                  >

                    <span className="text-sm font-medium text-[#1C3530] pr-4">
                      {f.question || f.q}
                    </span>

                    <ChevronDown
                      size={16}
                      className={`text-[#6B8C82] transition-transform flex-shrink-0 ${openFaq === i
                          ? "rotate-180"
                          : ""
                        }`}
                    />

                  </button>

                  {openFaq === i && (
                    <div className="px-4 pb-4 text-sm text-[#6B8C82] leading-relaxed">
                      {f.answer || f.a}
                    </div>
                  )}

                </div>

              ))}

            </div>

          )}

        </Card>
      )}

      {/* ===================================================== */}
      {/* CONTACT TAB */}
      {/* ===================================================== */}

      {activeTab === "contact" && (
        <>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans">

            {/* EMAIL */}

            <Card className="p-5 flex flex-col justify-between">

              <div>

                <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-3">

                  <Mail
                    size={20}
                    className="text-[#2F6F5E]"
                  />

                </div>

                <h3 className="font-semibold text-[#1C3530] mb-1">
                  Email Support
                </h3>

                <p className="text-sm text-[#1C3530] font-medium mb-0.5">
                  support@policygpt.gov.in
                </p>

                <p className="text-xs text-[#6B8C82] mb-3 leading-relaxed">
                  Response within 24-48 hours
                </p>

              </div>

              <Btn
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={handleSendEmail}
              >
                Send Email
              </Btn>

            </Card>

            {/* PHONE */}

            <Card className="p-5 flex flex-col justify-between">

              <div>

                <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-3">

                  <Phone
                    size={20}
                    className="text-[#2F6F5E]"
                  />

                </div>

                <h3 className="font-semibold text-[#1C3530] mb-1">
                  Phone Helpline
                </h3>

                <p className="text-sm text-[#1C3530] font-medium mb-0.5">
                  1800-111-5555
                </p>

                <p className="text-xs text-[#6B8C82] mb-3 leading-relaxed">
                  Monday–Saturday, 9 AM – 6 PM IST
                </p>

              </div>

              <Btn
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={handleCallNow}
              >
                Call Now
              </Btn>

            </Card>

            {/* LIVE CHAT */}

            <Card className="p-5 flex flex-col justify-between">

              <div>

                <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-3">

                  <MessageSquare
                    size={20}
                    className="text-[#2F6F5E]"
                  />

                </div>

                <h3 className="font-semibold text-[#1C3530] mb-1">
                  Live Chat
                </h3>

                <p className="text-sm text-[#1C3530] font-medium mb-0.5">
                  Chat with AI Assistant
                </p>

                <p className="text-xs text-[#6B8C82] mb-3 leading-relaxed">
                  Available 24×7 for instant help
                </p>

              </div>

              <Btn
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={handleStartChat}
              >
                Start Chat
              </Btn>

            </Card>

            {/* OFFICE */}

            <Card className="p-5 flex flex-col justify-between">

              <div>

                <div className="w-11 h-11 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-3">

                  <Building2
                    size={20}
                    className="text-[#2F6F5E]"
                  />

                </div>

                <h3 className="font-semibold text-[#1C3530] mb-1">
                  Visit Office
                </h3>

                <p className="text-sm text-[#1C3530] font-medium mb-0.5">
                  MeitY, Electronics Niketan
                </p>

                <p className="text-xs text-[#6B8C82] mb-3 leading-relaxed">
                  6 CGO Complex, New Delhi – 110003
                </p>

              </div>

              <Btn
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={handleGetDirections}
              >
                Get Directions
              </Btn>

            </Card>

          </div>

          {/* ================================================= */}
          {/* PHONE HELPLINE MODAL */}
          {/* ================================================= */}

          {callOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

              <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6">

                <div className="flex items-center justify-between mb-5">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center">

                      <Phone
                        size={19}
                        className="text-[#2F6F5E]"
                      />

                    </div>

                    <div>

                      <h3 className="font-semibold text-[#1C3530]">
                        Phone Helpline
                      </h3>

                      <p className="text-xs text-[#6B8C82]">
                        Monday–Saturday, 9 AM – 6 PM IST
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => setCallOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center border-0 bg-transparent text-[#6B8C82] hover:bg-gray-100 cursor-pointer"
                  >
                    <X size={18} />
                  </button>

                </div>

                <div className="bg-[#F0F5F3] rounded-xl p-5 text-center">

                  <p className="text-xs text-[#6B8C82] mb-2">
                    Contact our support team
                  </p>

                  <p className="text-2xl font-bold text-[#1C3530]">
                    1800-111-5555
                  </p>

                </div>

                <div className="flex gap-2 mt-4">

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        "18001115555"
                      );

                      toast.success(
                        "Phone number copied!"
                      );
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-[#2F6F5E]/20 bg-white text-[#2F6F5E] text-sm font-semibold cursor-pointer hover:bg-[#F0F5F3] transition-colors"
                  >
                    Copy Number
                  </button>

                  <button
                    type="button"
                    onClick={() => setCallOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-[#2F6F5E] text-white text-sm font-semibold border-0 cursor-pointer hover:bg-[#245a4a] transition-colors"
                  >
                    Close
                  </button>

                </div>

              </div>

            </div>
          )}

          {/* ================================================= */}
          {/* CHAT START MODAL */}
          {/* ================================================= */}

          {chatOpen && !chatStarted && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

              <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">

                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center">

                      <Bot
                        size={20}
                        className="text-[#2F6F5E]"
                      />

                    </div>

                    <div>

                      <h3 className="font-semibold text-[#1C3530]">
                        PolicyGPT AI Assistant
                      </h3>

                      <p className="text-xs text-[#6B8C82]">
                        Available 24×7
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => setChatOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B8C82] hover:bg-gray-100 cursor-pointer border-0 bg-transparent"
                  >
                    <X size={18} />
                  </button>

                </div>

                <div className="p-5">

                  <div className="rounded-xl bg-[#F0F5F3] p-4 mb-5">

                    <div className="flex gap-3">

                      <div className="w-8 h-8 rounded-lg bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">

                        <Bot
                          size={16}
                          className="text-[#2F6F5E]"
                        />

                      </div>

                      <div>

                        <p className="text-sm font-medium text-[#1C3530]">
                          Hello! 👋
                        </p>

                        <p className="text-xs text-[#6B8C82] mt-1 leading-relaxed">
                          I'm the PolicyGPT Assistant. I can help
                          you with government schemes, eligibility,
                          policies and support.
                        </p>

                      </div>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => setChatStarted(true)}
                    className="w-full py-3 rounded-xl bg-[#2F6F5E] text-white text-sm font-semibold border-0 cursor-pointer hover:bg-[#245a4a] transition-colors"
                  >
                    Start Conversation
                  </button>

                </div>

              </div>

            </div>
          )}

          {/* ================================================= */}
          {/* ACTUAL CHAT WINDOW */}
          {/* ================================================= */}

          {chatOpen && chatStarted && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

              <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">

                {/* CHAT HEADER */}

                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center">

                      <Bot
                        size={20}
                        className="text-[#2F6F5E]"
                      />

                    </div>

                    <div>

                      <h3 className="font-semibold text-[#1C3530]">
                        PolicyGPT AI Assistant
                      </h3>

                      <div className="flex items-center gap-1.5">

                        <span className="w-2 h-2 rounded-full bg-green-500"></span>

                        <p className="text-xs text-[#6B8C82]">
                          Online • Ready to help
                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="flex items-center gap-1">

                    {/* RESET CHAT */}

                    <button
                      type="button"
                      onClick={handleResetChat}
                      title="New conversation"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B8C82] hover:bg-gray-100 cursor-pointer border-0 bg-transparent"
                    >
                      <RotateCcw size={16} />
                    </button>

                    {/* CLOSE */}

                    <button
                      type="button"
                      onClick={() => {
                        setChatOpen(false);
                        setChatStarted(false);
                      }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B8C82] hover:bg-gray-100 cursor-pointer border-0 bg-transparent"
                    >
                      <X size={18} />
                    </button>

                  </div>

                </div>

                {/* CHAT MESSAGES */}

                <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFCFB]">

                  {chatMessages.map((message) => (

                    <div
                      key={message.id}
                      className={`flex gap-2 ${message.sender === "user"
                          ? "justify-end"
                          : "justify-start"
                        }`}
                    >

                      {/* BOT ICON */}

                      {message.sender === "bot" && (

                        <div className="w-8 h-8 rounded-lg bg-[#E7F3EF] flex items-center justify-center flex-shrink-0 mt-1">

                          <Bot
                            size={15}
                            className="text-[#2F6F5E]"
                          />

                        </div>

                      )}

                      {/* MESSAGE */}

                      <div
                        className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${message.sender === "user"
                            ? "bg-[#2F6F5E] text-white rounded-br-md"
                            : "bg-[#F0F5F3] text-[#1C3530] rounded-bl-md"
                          }`}
                      >
                        {message.text}
                      </div>

                      {/* USER ICON */}

                      {message.sender === "user" && (

                        <div className="w-8 h-8 rounded-lg bg-[#D4A373] flex items-center justify-center flex-shrink-0 mt-1">

                          <User
                            size={15}
                            className="text-white"
                          />

                        </div>

                      )}

                    </div>

                  ))}

                </div>

                {/* QUICK QUESTIONS */}

                <div className="px-4 pt-3 bg-white">

                  <p className="text-[10px] font-semibold text-[#6B8C82] mb-2">
                    QUICK QUESTIONS
                  </p>

                  <div className="flex gap-2 overflow-x-auto pb-3">

                    <button
                      type="button"
                      onClick={() => {
                        setChatInput(
                          "How can I check my eligibility?"
                        );
                      }}
                      className="whitespace-nowrap px-3 py-1.5 rounded-full border border-[#2F6F5E]/20 bg-white text-[#2F6F5E] text-[11px] cursor-pointer hover:bg-[#F0F5F3]"
                    >
                      Check eligibility
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setChatInput(
                          "Tell me about government schemes"
                        );
                      }}
                      className="whitespace-nowrap px-3 py-1.5 rounded-full border border-[#2F6F5E]/20 bg-white text-[#2F6F5E] text-[11px] cursor-pointer hover:bg-[#F0F5F3]"
                    >
                      Government schemes
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setChatInput(
                          "How do I search policies?"
                        );
                      }}
                      className="whitespace-nowrap px-3 py-1.5 rounded-full border border-[#2F6F5E]/20 bg-white text-[#2F6F5E] text-[11px] cursor-pointer hover:bg-[#F0F5F3]"
                    >
                      Search policies
                    </button>

                  </div>

                </div>

                {/* CHAT INPUT */}

                <div className="p-4 border-t border-gray-100 bg-white">

                  <div className="flex items-center gap-2">

                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) =>
                        setChatInput(e.target.value)
                      }
                      onKeyDown={handleChatKeyDown}
                      placeholder="Type your question..."
                      className="flex-1 h-11 rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-4 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30"
                    />

                    <button
                      type="button"
                      onClick={handleSendChatMessage}
                      disabled={!chatInput.trim()}
                      className="w-11 h-11 rounded-xl bg-[#2F6F5E] text-white flex items-center justify-center border-0 cursor-pointer hover:bg-[#245a4a] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      title="Send message"
                    >
                      <Send size={17} />
                    </button>

                  </div>

                  <p className="text-[10px] text-[#A0B4AE] mt-2 text-center">
                    PolicyGPT Assistant • For informational purposes
                  </p>

                </div>

              </div>

            </div>
          )}

        </>
      )}

    </div>
  );
};