import type { Metadata } from "next";
import { professor } from "@/data/portfolio";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Link from "next/link";

export const metadata: Metadata = {
  title: `Research Guidance | ${professor.name}`,
  description: `Ph.D. and M.Tech scholars supervised by ${professor.name}.`,
};

export default function GuidancePage() {
  const { guidance, profiles } = professor;

  const completedPhd = guidance.phd.filter((s) => s.status === "completed");
  const ongoingPhd = guidance.phd.filter((s) => s.status === "ongoing");

  const summary = [
    { value: completedPhd.length, label: "Ph.D. Awarded" },
    { value: ongoingPhd.length, label: "Ph.D. Ongoing" },
    { value: guidance.mtech.length, label: "M.Tech Guided" },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        <div className="page-wrap">
          {/* Hero Section */}
          <section style={{ paddingBlock: "60px 40px" }}>
            <p className="hero__tag">Research Supervision</p>
            <h1 className="hero__heading">Doctoral & Postgraduate Guidance</h1>
            <div className="hero__divider" />
            <p className="hero__description" style={{ marginTop: "8px" }}>
              Mentoring researchers across optimization, deep learning, sensor networks and distributed
              systems, from problem formulation through to publication and thesis defence.
            </p>
          </section>

          {/* Summary */}
          <section style={{ marginBottom: "80px" }}>
            <div className="stats-card stats-card--three">
              {summary.map((item) => (
                <div key={item.label} className="stat-item">
                  <span className="stat-value">{item.value}</span>
                  <span className="stat-label">{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Ph.D. Scholars */}
          <section style={{ marginBottom: "80px" }}>
            <h2 className="navbar__brand-name" style={{ fontSize: "2rem", marginBottom: "40px" }}>
              Ph.D. Scholars
            </h2>

            <div className="education-grid" style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
              gap: "30px"
            }}>
              {[...completedPhd, ...ongoingPhd].map((scholar) => {
                const completed = scholar.status === "completed";
                return (
                  <div key={scholar.name} style={{
                    background: "var(--surface)",
                    padding: "40px",
                    borderRadius: "4px",
                    border: "1px solid var(--border)",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.03)",
                    display: "flex",
                    flexDirection: "column"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                        {scholar.year}
                      </span>
                      <span style={{
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: "100px",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        border: "1px solid",
                        borderColor: completed ? "var(--border)" : "var(--gold)",
                        color: completed ? "var(--navy)" : "var(--gold)",
                        whiteSpace: "nowrap"
                      }}>
                        {completed ? "Awarded" : "Ongoing"}
                      </span>
                    </div>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", color: "var(--navy)", marginBlock: "12px 8px" }}>
                      {scholar.name}
                    </h3>
                    <p style={{ fontSize: "0.95rem", color: "var(--text-body)", lineHeight: 1.6, marginBottom: "20px" }}>
                      {scholar.topic}
                    </p>
                    <p style={{ marginTop: "auto", fontSize: "0.75rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {scholar.institution}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* M.Tech Dissertations */}
          <section style={{ marginBottom: "80px" }}>
            <h2 className="navbar__brand-name" style={{ fontSize: "2rem", marginBottom: "40px" }}>
              M.Tech Dissertations
            </h2>

            <div className="experience-timeline" style={{ position: "relative", paddingLeft: "30px", borderLeft: "2px solid var(--border)" }}>
              {guidance.mtech.map((student) => (
                <div key={student.name} className="experience-item" style={{ marginBottom: "48px", position: "relative" }}>
                  <div className="experience-dot" style={{
                    position: "absolute",
                    left: "-37px",
                    top: "6px",
                    width: "12px",
                    height: "12px",
                    background: "var(--navy)",
                    borderRadius: "50%",
                    border: "3px solid var(--bg)"
                  }} />

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--gold)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {student.year} · {student.institution}
                    </span>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", color: "var(--navy)", lineHeight: 1.3 }}>
                      {student.topic}
                    </h3>
                    <p style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--text-body)" }}>
                      {student.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Prospective Scholars CTA */}
          <section style={{ paddingBottom: "100px" }}>
            <div style={{ textAlign: "center", padding: "40px", border: "2px dashed var(--border)", borderRadius: "4px" }}>
              <h3 className="navbar__brand-name" style={{ fontSize: "1.5rem", marginBottom: "16px" }}>Interested in research supervision?</h3>
              <p className="hero__description" style={{ marginInline: "auto" }}>
                Prospective Ph.D. and M.Tech candidates working in my areas of interest are welcome to get in touch
                with a brief research proposal and CV.
              </p>
              <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "16px", marginTop: "24px" }}>
                <Link href="/contact" className="btn btn-primary">
                  Get in Touch
                </Link>
                <a href={profiles.googleScholar} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  Google Scholar
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
