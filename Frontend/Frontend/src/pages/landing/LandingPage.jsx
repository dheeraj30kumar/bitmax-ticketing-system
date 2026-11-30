
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Headset,
  Ticket,
  Mail,
  Bell,
  ShieldCheck,
  Users,
  ArrowRight,
  CheckCircle2,
  Zap,
  MessageSquare,
  Menu,
} from "lucide-react";
import { useState } from "react";

const features = [
  {
    icon: Ticket,
    title: "Smart Ticket Management",
    description:
      "Create, organize, assign and track support tickets from one centralized workspace.",
  },
  {
    icon: Mail,
    title: "Email Integration",
    description:
      "Connect email conversations with support tickets and keep every response organized.",
  },
  {
    icon: Bell,
    title: "Real-Time Notifications",
    description:
      "Stay informed about ticket assignments, replies and important status updates.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Help administrators and agents collaborate with internal notes and activity tracking.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    description:
      "Manage access for administrators, support agents and customers securely.",
  },
  {
    icon: MessageSquare,
    title: "Centralized Conversations",
    description:
      "Keep ticket messages, attachments and support history together in one place.",
  },
];

function LandingPage() {
  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  const [menuOpen, setMenuOpen] = useState(false);

  const primaryLink = isAuthenticated ? "/dashboard" : "/register";
  const primaryText = isAuthenticated ? "Open Dashboard" : "Get Started";

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-800">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Headset size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                BitMax
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Support System
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-sm font-medium text-slate-600 hover:text-blue-600">
              Home
            </a>
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-blue-600">
              Features
            </a>
            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-blue-600">
              About
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {!isAuthenticated && (
              <Link
                to="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>
            )}
            <Link
              to={primaryLink}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              {primaryText}
              <ArrowRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            <Menu size={23} />
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <a href="#home" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-slate-600">
                Home
              </a>
              <a href="#features" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-slate-600">
                Features
              </a>
              <a href="#about" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-slate-600">
                About
              </a>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 text-sm font-medium text-slate-600"
                >
                  Login
                </Link>
              )}
              <Link
                to={primaryLink}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
              >
                {primaryText}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <main>
        <section
          id="home"
          className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-2 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
                <Zap size={15} />
                Simplifying customer support
              </div>

              <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Support made
                <span className="block text-blue-600">simple and smarter.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Manage support requests, organize conversations and empower
                your team with one centralized ticketing and email support
                platform.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={primaryLink}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                >
                  {primaryText}
                  <ArrowRight size={17} />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Centralized support
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Organized workflows
                </span>
              </div>
            </div>

            {/* DASHBOARD PREVIEW */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-5 rounded-[2rem] bg-blue-200/40 blur-3xl" />

              <div className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-blue-900/10 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs text-slate-500">Workspace</p>
                    <h3 className="mt-1 font-bold text-slate-800">
                      Support Dashboard
                    </h3>
                  </div>
                  <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <Headset size={20} />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {[
                    { label: "Total Tickets", value: "128", color: "blue" },
                    { label: "Open Tickets", value: "24", color: "amber" },
                    { label: "In Progress", value: "18", color: "indigo" },
                    { label: "Resolved", value: "86", color: "green" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4"
                    >
                      <p className="text-xs text-slate-500">{item.label}</p>
                      <p className="mt-2 text-2xl font-bold text-slate-800">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-slate-100 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">
                      Recent Tickets
                    </p>
                    <span className="text-xs text-blue-600">Overview</span>
                  </div>

                  {[
                    { id: "#TK-1024", title: "Login issue", status: "Open", color: "amber" },
                    { id: "#TK-1025", title: "Payment query", status: "Resolved", color: "green" },
                    { id: "#TK-1026", title: "Account support", status: "Pending", color: "blue" },
                  ].map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between gap-3 border-t border-slate-100 py-3 first:border-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <Ticket size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-700">
                            {ticket.title}
                          </p>
                          <p className="text-xs text-slate-400">{ticket.id}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {ticket.status}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-center text-[10px] text-slate-400">
                  Illustrative dashboard preview
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
                Features
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Everything your support team needs
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-500">
                Powerful tools to help your team manage customer requests
                efficiently and deliver better support experiences.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon size={23} />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-800">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="bg-slate-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
                About BitMax
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                One workspace for better support operations.
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-600">
                BitMax brings ticket management, email communication,
                team collaboration and notifications together to help
                support teams stay organized and responsive.
              </p>
              <Link
                to={primaryLink}
                className="mt-7 inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
              >
                {primaryText}
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <Ticket size={25} className="text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-800">
                  Organized tickets
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Track requests from creation to resolution.
                </p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <Users size={25} className="text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-800">
                  Connected teams
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Keep agents and administrators aligned.
                </p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm sm:col-span-2">
                <ShieldCheck size={25} className="text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-800">
                  Structured access and workflows
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Role-based permissions help keep support operations
                  organized and controlled.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-blue-600 px-6 py-12 text-center text-white sm:px-10 sm:py-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to organize your support?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Bring your support tickets, conversations and team workflows
              together with BitMax.
            </p>
            <Link
              to={primaryLink}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
            >
              {primaryText}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-600 p-2 text-white">
              <Headset size={17} />
            </div>
            <span className="font-bold text-slate-800">BitMax</span>
          </Link>

          <p className="text-center text-xs text-slate-500 sm:text-sm">
            © {new Date().getFullYear()} BitMax Support System. All rights reserved.
          </p>

          <div className="flex items-center gap-5 text-sm text-slate-500">
            <Link to="/login" className="hover:text-blue-600">
              Login
            </Link>
            <Link to="/register" className="hover:text-blue-600">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
