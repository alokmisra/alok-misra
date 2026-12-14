import { isAdminConfigured } from "@/lib/admin/auth";
import { professor } from "@/data/portfolio";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const configured = isAdminConfigured();

  return (
    <div className="admin-login">
      <div className="admin-card admin-login__card">
        <p className="hero__tag" style={{ marginBottom: "8px" }}>Site Admin</p>
        <h1 className="admin-title" style={{ fontSize: "1.6rem", marginBottom: "6px" }}>{professor.name}</h1>
        <p className="admin-subtitle" style={{ marginBottom: "28px" }}>Sign in to update the website.</p>

        {configured ? (
          <LoginForm />
        ) : (
          <div className="admin-notice admin-notice--error" style={{ marginBottom: 0 }}>
            Admin login is not configured. Set <strong>ADMIN_PASSWORD</strong> and{" "}
            <strong>ADMIN_SESSION_SECRET</strong> (at least 32 characters) in the server environment.
          </div>
        )}
      </div>
    </div>
  );
}
