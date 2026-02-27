import { Link } from "react-router-dom";

export default function GovFooter() {
  return (
    <footer className="bg-foreground text-background">
      <div className="tricolor-bar" />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-display text-lg font-bold mb-3">Election Commission of India</h3>
            <p className="text-sm opacity-70 leading-relaxed">
              Ensuring free, fair, and transparent elections through secure digital voting infrastructure.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-80">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="opacity-70 hover:opacity-100 transition-opacity">About Elections</Link></li>
              <li><Link to="/guidelines" className="opacity-70 hover:opacity-100 transition-opacity">Voter Guidelines</Link></li>
              <li><Link to="/register" className="opacity-70 hover:opacity-100 transition-opacity">Register to Vote</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-80">Contact</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li>Nirvachan Sadan, Ashoka Road</li>
              <li>New Delhi - 110001</li>
              <li>Toll Free: 1800-111-950</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-background/10 mt-8 pt-4 text-center text-xs opacity-50">
          © 2026 Election Commission of India. All rights reserved. | Government of India
        </div>
      </div>
    </footer>
  );
}
