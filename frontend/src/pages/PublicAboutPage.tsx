import React from 'react';
import { 
  Brain, CheckCircle, BarChart2, Bell, Activity, ShieldCheck, 
  Globe, Layers, FileText, Building2, Users, ArrowRight, MapPin, 
  Send, Mail, Phone 
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Btn } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { LogoMark } from '../components/ui/Logo';
import { useAuth } from '../context/AuthContext';
import { policyService } from '../services/policyService';
import { feedbackService } from '../services/feedbackService';

export const PublicAboutPage = () => {
  const { navigate } = useAuth();

  const [stats, setStats] = React.useState({
    activePolicies: 0,
    governmentSchemes: 0,
    ministriesCovered: 0,
    citizensServed: 0
  });

  // Contact form state
  const [contactName, setContactName] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactSubject, setContactSubject] = React.useState("General Inquiry");
  const [contactMessage, setContactMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [contactSuccess, setContactSuccess] = React.useState<string | null>(null);
  const [contactError, setContactError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await policyService.getPublicStats();
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.warn("Failed to fetch public stats", err);
      }
    };
    fetchStats();
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(null);
    setContactError(null);

    // Form validation
    if (!contactName.trim()) {
      setContactError("Name is required.");
      return;
    }
    if (!contactEmail.trim()) {
      setContactError("Email is required.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      setContactError("Please enter a valid email address.");
      return;
    }
    if (!contactMessage.trim()) {
      setContactError("Message is required.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await feedbackService.submitContact({
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage
      });

      if (res.success) {
        setContactSuccess("Your message has been sent successfully. A support team member will contact you soon.");
        setContactName("");
        setContactEmail("");
        setContactSubject("General Inquiry");
        setContactMessage("");
      } else {
        setContactError(res.message || "Failed to send message. Please try again.");
      }
    } catch (err: any) {
      console.error("Failed to submit contact message", err);
      const errMsg = err.response?.data?.message || "Failed to send message. Please try again.";
      setContactError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };
  
  const features = [
    { icon: Brain, title: "AI Policy Assistant", desc: "Helps users understand and find relevant government policies and schemes." },
    { icon: CheckCircle, title: "Eligibility Checker", desc: "Checks a citizen's profile details against scheme eligibility criteria and displays eligible schemes." },
    { icon: Globe, title: "Policy & Scheme Search", desc: "Allows users to search and explore government policies and schemes." },
    { icon: BarChart2, title: "Policy Comparison", desc: "Allows users to compare policies/schemes and their important details." },
    { icon: Bell, title: "Notifications", desc: "Provides relevant policy, scheme and deadline notifications." },
    { icon: Activity, title: "Analytics Dashboard", desc: "Provides statistics and insights about policies, schemes and application usage for authorized users." },
    { icon: ShieldCheck, title: "Government/Admin Management", desc: "Allows authorized government users/admins to manage policies, schemes, users and related information." },
    { icon: Layers, title: "Feedback & Support", desc: "Allows users to submit feedback or report issues." },
  ];

  const techStack = [
    { name: "React & TypeScript", category: "Frontend", icon: "⚛️" },
    { name: "Node.js & Express", category: "Backend", icon: "🟢" },
    { name: "MongoDB & Mongoose", category: "Database", icon: "🍃" },
    { name: "JWT Authentication", category: "Security", icon: "🔐" },
    { name: "Tailwind CSS", category: "Styling", icon: "🎨" },
    { name: "Nodemailer", category: "Email Service", icon: "✉️" },
  ];

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1a3d35] via-[#2F6F5E] to-[#1d5246] py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 30% 60%, #D4A373 0%, transparent 50%)" }} />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex justify-center mb-2">
            <LogoMark size={56} />
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-white mt-4 mb-4">About PolicyGPT AI</h1>
          <p className="text-white/75 max-w-2xl mx-auto text-base leading-relaxed">
            India's first AI-powered Government Policy Intelligence Platform — bridging the gap between citizens and the benefits they deserve.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Mission */}
        <section className="py-14 text-left">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <Badge variant="success">Our Mission</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C3530] mt-3 mb-4 leading-tight">
                Making Government Benefits Accessible to Every Indian
              </h2>
              <p className="text-[#6B8C82] leading-relaxed mb-4 text-sm">
                PolicyGPT AI is a platform that helps citizens discover, search, understand and compare government policies and welfare schemes, check their eligibility, and receive relevant information and notifications.
              </p>
              <p className="text-[#6B8C82] leading-relaxed mb-6 text-sm">
                By aggregating policy information and using intelligent matching algorithms, we bridge the gap between complex government guidelines and the citizens who benefit from them, ensuring that eligibility criteria and updates are transparent and accessible.
              </p>
              <div className="flex gap-3">
                <Btn variant="primary" size="md" onClick={() => navigate("register")} icon={ArrowRight}>Get Started</Btn>
                <Btn variant="outline" size="md" onClick={() => navigate("public-eligibility")}>Check Eligibility</Btn>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Active Policies", value: String(stats.activePolicies), icon: FileText, color: "green" as const },
                { label: "Government Schemes", value: String(stats.governmentSchemes), icon: Layers, color: "gold" as const },
                { label: "Ministries Covered", value: String(stats.ministriesCovered), icon: Building2, color: "blue" as const },
                { label: "Citizens Served", value: String(stats.citizensServed), icon: Users, color: "purple" as const },
              ].map(s => (
                <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} color={s.color} />
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-10 border-t border-[rgba(47,111,94,0.1)] text-left">
          <div className="text-center mb-10">
            <Badge variant="success">Platform Features</Badge>
            <h2 className="text-2xl font-bold text-[#1C3530] mt-3 mb-2">Everything You Need in One Place</h2>
            <p className="text-[#6B8C82] text-sm max-w-lg mx-auto">A unified intelligence platform built for citizens, government officials, and policy researchers.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map(f => (
              <Card key={f.title} className="p-5 hover:shadow-[0_4px_20px_rgba(47,111,94,0.1)] transition-all">
                <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-3">
                  <f.icon size={18} className="text-[#2F6F5E]" />
                </div>
                <h3 className="text-sm font-semibold text-[#1C3530] mb-1.5">{f.title}</h3>
                <p className="text-xs text-[#6B8C82] leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Tech stack */}
        <section className="py-10 border-t border-[rgba(47,111,94,0.1)]">
          <div className="text-center mb-8">
            <Badge variant="info">Technology</Badge>
            <h2 className="text-2xl font-bold text-[#1C3530] mt-3 mb-2">Built on Trusted Technology</h2>
            <p className="text-[#6B8C82] text-sm">Enterprise-grade infrastructure aligned with Government of India digital standards.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {techStack.map(t => (
              <Card key={t.name} className="p-4 text-center hover:shadow-[0_4px_16px_rgba(47,111,94,0.1)] transition-all">
                <div className="text-2xl mb-2">{t.icon}</div>
                <p className="text-xs font-semibold text-[#1C3530]">{t.name}</p>
                <p className="text-[10px] text-[#6B8C82] mt-0.5">{t.category}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="py-10 border-t border-[rgba(47,111,94,0.1)] mb-6 text-left">
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div>
              <Badge variant="gold">Get In Touch</Badge>
              <h2 className="text-2xl font-bold text-[#1C3530] mt-3 mb-4">Contact Us</h2>
              <p className="text-[#6B8C82] mb-6 text-sm">Have questions about PolicyGPT AI? Reach out to our support team or partnership office.</p>
              <div className="space-y-4">
                {[
                  { icon: Mail, label: "Email", value: "support@policygpt.gov.in" },
                  { icon: Phone, label: "Helpline", value: "1800-POLICY (1800-765-429)" },
                  { icon: MapPin, label: "Office", value: "Electronics Niketan, New Delhi – 110003" },
                  { icon: Globe, label: "Website", value: "www.policygpt.gov.in" },
                ].map(c => (
                  <div key={c.label} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E7F3EF] flex items-center justify-center flex-shrink-0">
                      <c.icon size={16} className="text-[#2F6F5E]" />
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B8C82]">{c.label}</p>
                      <p className="text-sm font-medium text-[#1C3530]">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Card className="p-6">
              <h3 className="font-semibold text-[#1C3530] mb-4">Send a Message</h3>
              <form onSubmit={handleContactSubmit} className="space-y-3">
                {contactSuccess && (
                  <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl text-xs font-semibold">
                    {contactSuccess}
                  </div>
                )}
                {contactError && (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs font-semibold">
                    {contactError}
                  </div>
                )}
                <Input label="Your Name" placeholder="Full name" value={contactName} onChange={setContactName} />
                <Input label="Email" type="email" placeholder="your@email.com" value={contactEmail} onChange={setContactEmail} />
                <div>
                  <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Subject</label>
                  <select 
                    value={contactSubject} 
                    onChange={e => setContactSubject(e.target.value)}
                    className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="Government Partnership">Government Partnership</option>
                    <option value="Media & Press">Media & Press</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1C3530] mb-1.5">Message</label>
                  <textarea 
                    rows={4} 
                    placeholder="Your message..."
                    value={contactMessage}
                    onChange={e => setContactMessage(e.target.value)}
                    className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 resize-none" 
                  />
                </div>
                <Btn type="submit" variant="primary" size="md" className="w-full justify-center" icon={Send} disabled={submitting}>
                  {submitting ? "Sending..." : "Send Message"}
                </Btn>
              </form>
            </Card>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
