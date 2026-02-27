import GovLayout from "@/components/GovLayout";
import { Shield, Scale, Eye, FileText } from "lucide-react";

export default function AboutPage() {
  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-6">About the Election System</h1>
          <div className="tricolor-bar mb-8 rounded" />

          <div className="prose max-w-none space-y-6">
            <p className="text-lg text-muted-foreground leading-relaxed">
              The Government Online Voting System (GOVS) is a secure, transparent, and accessible 
              digital voting platform developed under the aegis of the Election Commission of India. 
              It aims to modernize the democratic process while maintaining the highest standards of 
              electoral integrity.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
              {[
                { icon: Shield, title: "Security First", desc: "AES-256 encryption, JWT authentication, and complete vote anonymity ensure tamper-proof elections." },
                { icon: Scale, title: "Fair & Transparent", desc: "Role-based access control and comprehensive audit trails maintain electoral integrity." },
                { icon: Eye, title: "Accessible", desc: "WCAG compliant interface accessible to all citizens regardless of ability or location." },
                { icon: FileText, title: "Auditable", desc: "Every administrative action is logged for complete transparency and accountability." },
              ].map((item, i) => (
                <div key={i} className="gov-card p-5 flex gap-4">
                  <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                    <item.icon className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-display font-bold mt-10 mb-4">System Architecture</h2>
            <div className="gov-card p-5 saffron-accent-border">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Vote Encryption:</strong> Votes are encrypted using AES-256 before storage, ensuring no individual vote can be traced back to a voter.</li>
                <li>• <strong>Identity Separation:</strong> Voter identity and vote records are stored separately, preventing any correlation.</li>
                <li>• <strong>Role-Based Access:</strong> Three-tier access control (Voter, BLO, Admin) with distinct permissions.</li>
                <li>• <strong>Audit Logging:</strong> Every action in the system is recorded with timestamps and metadata.</li>
                <li>• <strong>Tamper Detection:</strong> Real-time monitoring for suspicious activity and duplicate vote attempts.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </GovLayout>
  );
}
