import { redirect } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { getSession } from "@/lib/auth";
import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.user.role === "rep" ? "/seller" : "/room");
  return (
    <main className="login-page">
      <section className="login-story">
        <Brand light />
        <div className="login-story-main">
          <span className="eyebrow light">
            YOUR SHARED SPACE TO MOVE FORWARD
          </span>
          <h1>
            Great partnerships.
            <br />
            One shared room.
          </h1>
          <p>
            The right people, resources, and next steps.
            <br />
            Everything you need, together in one place.
          </p>
          <div className="login-preview">
            <div className="login-preview-head">
              <span className="status-dot" /> Your sales room{" "}
              <ArrowUpRight size={16} />
            </div>
            {[
              "A clear view of your partnership",
              "Resources curated for your team",
              "A shared path to what's next",
            ].map((text) => (
              <div key={text} className="login-preview-row">
                <span>
                  <Check size={14} />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>
        <small>Built for better buying experiences.</small>
      </section>
      <section className="login-panel">
        <div className="login-mobile-brand">
          <Brand />
        </div>
        <div className="login-card">
          <span className="eyebrow">WELCOME TO YOUR SALES ROOM</span>
          <h2>Good to see you.</h2>
          <p className="muted">Sign in to your shared workspace.</p>
          <LoginForm />
          <div className="login-help">
            Use your CRM account credentials.
            <br />
            Sales reps and buyers sign in here.
          </div>
        </div>
        <span className="login-footer">
          © {new Date().getFullYear()} Secureframe
        </span>
      </section>
    </main>
  );
}
