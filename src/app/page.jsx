'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mic,
  BarChart3,
  Sparkles,
  Shield,
  Zap,
  ChevronDown,
  Check,
} from 'lucide-react';
import MarketingLayout from '@/layouts/MarketingLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PRICING_PLANS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
};

const features = [
  {
    icon: Mic,
    title: 'Voice-first AI interviews',
    desc: 'Natural conversations with real-time speech — no typing required.',
  },
  {
    icon: BarChart3,
    title: 'Deep performance analytics',
    desc: 'Track confidence, pace, filler words, and technical depth over time.',
  },
  {
    icon: Sparkles,
    title: 'Personalized feedback',
    desc: 'Actionable insights tailored to your resume and target role.',
  },
  {
    icon: Shield,
    title: 'Private & secure',
    desc: 'Your data stays encrypted. Practice without pressure.',
  },
];

const steps = [
  { n: '01', title: 'Upload resume & JD', desc: 'We tailor questions to your background and role.' },
  { n: '02', title: 'Start live session', desc: 'Face the AI interviewer with camera and mic.' },
  { n: '03', title: 'Get instant feedback', desc: 'Scores, strengths, weaknesses, and a growth roadmap.' },
];

const faqs = [
  {
    q: 'How realistic are the interviews?',
    a: 'Our AI adapts follow-up questions based on your answers, mimicking senior interviewer behavior.',
  },
  {
    q: 'Do I need a webcam?',
    a: 'Recommended for eye-contact analysis, but you can practice audio-only.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Pro plans are month-to-month with no long-term commitment.',
  },
];

export default function LandingPage() {
  return (
    <MarketingLayout>
      <section className="relative overflow-hidden px-4 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border glass px-4 py-1.5 text-xs text-muted-foreground mb-6">
              <Zap className="h-3.5 w-3.5 text-accent" />
              AI-powered interview practice
            </span>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Ace your next interview with{' '}
              <span className="text-gradient">AI coaching</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Practice technical, behavioral, and system design interviews in a realistic live room.
              Get scored feedback in minutes.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/register">Start free interview</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mx-auto mt-16 max-w-4xl rounded-3xl glass border border-border p-2 shadow-glow"
          >
            <div className="aspect-video rounded-2xl bg-gradient-to-br from-violet-950/80 via-background to-blue-950/60 flex items-center justify-center">
              <div className="grid grid-cols-2 gap-4 p-8 w-full max-w-lg">
                <div className="h-24 rounded-xl bg-muted/50 animate-pulse-slow" />
                <motion.div className="h-24 rounded-xl bg-primary/20" />
                <div className="col-span-2 h-16 rounded-xl bg-muted/30" />
              </div>
            </div>
          </motion.div>
          <motion.a
            href="#features"
            className="mt-12 inline-block text-muted-foreground"
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <ChevronDown className="h-6 w-6 mx-auto" />
          </motion.a>
        </div>
      </section>

      <section id="features" className="px-4 py-24 lg:px-8 border-t border-border/50">
        <div className="mx-auto max-w-7xl">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-4">
            Everything you need to prepare
          </motion.h2>
          <motion.p {...fadeUp} className="text-center text-muted-foreground mb-16 max-w-xl mx-auto">
            From first mock to offer-ready — one platform.
          </motion.p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div key={f.title} {...fadeUp} transition={{ delay: i * 0.1 }}>
                <Card className="h-full hover:border-accent/40 transition-colors">
                  <CardContent className="p-6">
                    <f.icon className="h-10 w-10 text-accent mb-4" />
                    <h3 className="font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-4 py-24 lg:px-8 bg-muted/20">
        <div className="mx-auto max-w-7xl">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-16">
            How it works
          </motion.h2>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div key={s.n} {...fadeUp} transition={{ delay: i * 0.15 }}>
                <Card>
                  <CardHeader>
                    <span className="text-4xl font-bold text-gradient">{s.n}</span>
                    <CardTitle className="mt-4">{s.title}</CardTitle>
                    <CardDescription>{s.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="px-4 py-24 lg:px-8">
        <motion.div className="mx-auto max-w-7xl">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-4">
            Simple pricing
          </motion.h2>
          <motion.p {...fadeUp} className="text-center text-muted-foreground mb-16">
            Start free. Upgrade when you are ready.
          </motion.p>
          <div className="grid gap-6 md:grid-cols-3">
            {PRICING_PLANS.map((plan, i) => (
              <motion.div key={plan.name} {...fadeUp} transition={{ delay: i * 0.1 }}>
                <Card
                  className={cn(
                    'h-full',
                    plan.highlighted && 'border-accent shadow-glow ring-1 ring-accent/30'
                  )}
                >
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <p className="text-3xl font-bold mt-2">
                      {plan.price}
                      <span className="text-sm font-normal text-muted-foreground">{plan.period}</span>
                    </p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-success shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full"
                      variant={plan.highlighted ? 'default' : 'outline'}
                      asChild
                    >
                      <Link href="/register">{plan.cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section id="faq" className="px-4 py-24 lg:px-8 border-t border-border/50">
        <div className="mx-auto max-w-3xl">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-12">
            FAQ
          </motion.h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div key={faq.q} {...fadeUp} transition={{ delay: i * 0.08 }}>
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">{faq.q}</h3>
                    <p className="text-sm text-muted-foreground">{faq.a}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-12 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} AI Mock Interview. All rights reserved.
      </footer>
    </MarketingLayout>
  );
}
