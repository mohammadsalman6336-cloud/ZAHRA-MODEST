import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

type PolicyType = 'privacy' | 'terms' | 'shipping' | null;

const POLICY_COPY: Record<Exclude<PolicyType, null>, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'ZEHRA MODEST respects your privacy. Personal details including your name, delivery address, phone number, and email are stored securely and used exclusively to fulfill orders and communicate shipping updates.',
      'We never sell or share customer information with third-party marketing brokers. You may update or remove saved addresses from your account at any time.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      'All garments and accessories displayed on ZEHRA MODEST are crafted in small curated batches. Prices are displayed in your selected currency with INR as our primary settlement currency.',
      'Orders placed before 2:00 PM IST are processed the same business day. Promotional codes apply to eligible merchandise prior to applicable GST.',
    ],
  },
  shipping: {
    title: 'Shipping & Returns',
    body: [
      'Complimentary standard shipping is included on all orders above ₹999 (₹99 flat fee below threshold). Standard delivery arrives within 3–5 business days across major cities and 5–7 business days internationally.',
      'Unworn, unwashed pieces with original tags and luxury packaging may be returned or exchanged within 14 days of delivery.',
    ],
  },
};

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [policy, setPolicy] = useState<PolicyType>(null);

  return (
    <>
      <footer className="bg-surface-container border-t border-outline/20 mt-auto pb-20 md:pb-0">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 py-10 max-w-7xl mx-auto gap-6">
          <div className="flex flex-col items-center md:items-start gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-serif text-xl font-bold text-primary tracking-wider"
            >
              ZEHRA MODEST
            </button>
            <p className="text-xs text-on-surface-variant">
              © 2026 ZEHRA MODEST. All Rights Reserved.
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-6 text-xs text-on-surface-variant">
            <button
              type="button"
              onClick={() => setPolicy('privacy')}
              className="hover:text-primary transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicy('terms')}
              className="hover:text-primary transition-colors"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setPolicy('shipping')}
              className="hover:text-primary transition-colors"
            >
              Shipping &amp; Returns
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hover:text-primary transition-colors"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin-dashboard')}
              className="text-secondary hover:text-primary font-medium transition-colors"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </footer>

      {policy && (
        <div
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPolicy(null)}
        >
          <div
            className="bg-surface border border-outline/25 rounded-lg max-w-lg w-full p-6 sm:p-8 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-outline/15 pb-3">
              <h3 className="font-serif text-xl font-semibold text-primary">
                {POLICY_COPY[policy].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicy(null)}
                aria-label="Close modal"
                className="p-1.5 text-on-surface-variant hover:text-primary rounded"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm text-on-surface-variant leading-relaxed">
              {POLICY_COPY[policy].body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setPolicy(null)}
                className="bg-primary text-on-primary px-5 py-2 rounded text-xs font-medium hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
