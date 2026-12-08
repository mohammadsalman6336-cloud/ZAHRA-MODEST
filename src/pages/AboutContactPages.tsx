import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LOCAL_ASSETS, STITCH_IMAGES } from '../data/catalog';
import { AppRoute } from '../types';
import { SafeImage } from '../components/SafeImage';

export const AboutPage: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  return (
    <main className="max-w-7xl w-full mx-auto px-6 py-12 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-medium tracking-widest text-secondary block">
            Our Heritage
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-primary leading-tight text-balance">
            The Art of Modest Drapery
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Founded with a devotion to quiet luxury, ZEHRA MODEST creates timeless hijabs, niqabs,
            stoles, and modest silhouettes tailored for contemporary life. Every textile is chosen
            for its breathability, fluid fall, and enduring opacity.
          </p>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            From our signature slip-resistant micro-crinkle chiffon to featherweight beechwood modal
            and hand-finished silk crepe abayas, we craft wardrobe foundations designed to move with
            grace across seasons.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-2 bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <span>Explore the Collection</span>
            <ArrowRight size={16} />
          </button>
        </div>
        <div className="lg:col-span-6 aspect-[4/3] rounded-md overflow-hidden bg-surface-container">
          <SafeImage
            src={STITCH_IMAGES.editorialDrape}
            fallbackSrc={LOCAL_ASSETS.heroBanner}
            alt="ZEHRA MODEST luxury textile craftsmanship"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-outline/20 pt-12">
        <div className="space-y-2">
          <span className="font-serif text-2xl text-secondary">01.</span>
          <h2 className="font-serif text-xl font-medium text-primary">Breathable Textiles</h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Sourced from specialist mills for airy comfort in warm climates without compromising
            coverage or drape.
          </p>
        </div>
        <div className="space-y-2">
          <span className="font-serif text-2xl text-secondary">02.</span>
          <h2 className="font-serif text-xl font-medium text-primary">Small-Batch Finishing</h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Each garment undergoes baby-hem edge inspection, tonal color matching, and hand-pressed
            packaging.
          </p>
        </div>
        <div className="space-y-2">
          <span className="font-serif text-2xl text-secondary">03.</span>
          <h2 className="font-serif text-xl font-medium text-primary">Timeless Neutrals</h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            A curated palette of warm ivory, taupe, espresso, champagne gold, and midnight noir made
            to pair effortlessly.
          </p>
        </div>
      </section>
    </main>
  );
};

export const ContactPage: React.FC = () => {
  const { user, profile, submitInquiry } = useStore();
  const [name, setName] = useState(profile?.fullName || user?.displayName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await submitInquiry(name, email, subject, message);
      setSent(true);
      setSubject('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-7xl w-full mx-auto px-6 py-12 flex-1">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-medium tracking-widest text-secondary block mb-1.5">
          Client Concierge
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">Contact Us</h1>
        <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
          Have a question about sizing, custom abaya lengths, bridal gifting, or an existing order?
          Our boutique specialists are here to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-surface-container-low border border-outline/20 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3.5">
            <MapPin size={18} className="text-secondary mt-0.5 shrink-0" />
            <div>
              <h2 className="font-serif text-base font-medium text-primary">Flagship Atelier</h2>
              <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                14 Pali Hill Road, Bandra West
                <br />
                Mumbai, Maharashtra 400050
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Mail size={18} className="text-secondary mt-0.5 shrink-0" />
            <div>
              <h2 className="font-serif text-base font-medium text-primary">Concierge Email</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">concierge@zehramodest.com</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Phone size={18} className="text-secondary mt-0.5 shrink-0" />
            <div>
              <h2 className="font-serif text-base font-medium text-primary">Phone &amp; WhatsApp</h2>
              <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                +91 22 4098 7120
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Clock size={18} className="text-secondary mt-0.5 shrink-0" />
            <div>
              <h2 className="font-serif text-base font-medium text-primary">Atelier Hours</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Monday – Saturday, 10:00 AM – 8:00 PM IST
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-surface-container-low border border-outline/20 rounded-lg p-6 sm:p-8">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 size={36} className="text-secondary mx-auto" />
              <h2 className="font-serif text-2xl font-medium text-primary">Message Received</h2>
              <p className="text-sm text-on-surface-variant max-w-md mx-auto">
                Thank you for reaching out. A ZEHRA MODEST client advisor will respond within one
                business day.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-3 border border-primary text-primary px-5 py-2 rounded text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amina Khan"
                    className="w-full bg-surface border border-outline/35 rounded px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="amina@example.com"
                    className="w-full bg-surface border border-outline/35 rounded px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Subject
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry, styling advice, or custom sizing"
                  className="w-full bg-surface border border-outline/35 rounded px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  minLength={5}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we may assist you..."
                  className="w-full bg-surface border border-outline/35 rounded px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
