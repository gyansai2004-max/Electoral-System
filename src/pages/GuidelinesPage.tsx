import GovLayout from "@/components/GovLayout";
import { CheckCircle } from "lucide-react";

export default function GuidelinesPage() {
  const sections = [
    {
      title: "Eligibility Requirements",
      items: [
        "Must be a citizen of India aged 18 years or above on the qualifying date.",
        "Must possess a valid Voter ID card (EPIC) or equivalent identity document.",
        "Must be registered in the electoral roll of the respective constituency.",
        "Must have completed identity verification by the assigned Block Level Officer (BLO).",
      ],
    },
    {
      title: "Registration Process",
      items: [
        "Visit the registration page and fill in all required personal details.",
        "Upload scanned copies of valid identity documents (Aadhaar, Voter ID, Passport).",
        "Your registration will be reviewed and verified by your constituency's BLO.",
        "You will receive a confirmation once your identity is verified.",
      ],
    },
    {
      title: "Voting Guidelines",
      items: [
        "Voting is available only during the designated election window (typically 8 AM - 6 PM).",
        "Each voter can cast only ONE vote per election. This action is irreversible.",
        "Review all candidates carefully before casting your vote.",
        "After voting, you will receive an encrypted confirmation receipt.",
        "Do NOT share your login credentials with anyone.",
      ],
    },
    {
      title: "Security & Privacy",
      items: [
        "Your vote is encrypted using AES-256 encryption before being stored.",
        "No one — including administrators — can trace a vote back to your identity.",
        "Always logout after voting, especially on shared devices.",
        "Report any suspicious activity to the Election Commission helpline: 1800-111-950.",
      ],
    },
  ];

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-6">Voter Guidelines</h1>
          <div className="tricolor-bar mb-8 rounded" />

          <div className="space-y-8">
            {sections.map((section, i) => (
              <div key={i} className="gov-card p-6">
                <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 rounded-full bg-navy text-primary-foreground items-center justify-center text-sm font-body">
                    {i + 1}
                  </span>
                  {section.title}
                </h2>
                <ul className="space-y-3">
                  {section.items.map((item, j) => (
                    <li key={j} className="flex gap-3 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-india-green shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </GovLayout>
  );
}
