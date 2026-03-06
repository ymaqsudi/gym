"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

type Exercise = {
  id: string;
  name: string;
  target_sets: number;
  target_reps: number;
  target_weight: number;
  position: number;
};

type Day = {
  id: string;
  label: string;
  position: number;
  program_exercises: Exercise[];
};

type Program = {
  id: string;
  name: string;
  is_active: boolean;
  program_days: Day[];
};

export default function ProgramsClient({ programs }: { programs: Program[] }) {
  const router = useRouter();
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [showNewProgram, setShowNewProgram] = useState(false);
  const [programName, setProgramName] = useState("");
  const [loading, setLoading] = useState(false);

  const createProgram = async () => {
    if (!programName.trim()) return;
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

    await supabase.from("programs").insert({
      name: programName.trim(),
      user_id: session.user.id,
      is_active: programs.length === 0,
    });

    setProgramName("");
    setShowNewProgram(false);
    setLoading(false);
    router.refresh();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f7f7",
        fontFamily: "-apple-system, 'SF Pro Display', sans-serif",
        padding: "0 0 80px",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #f0f0f0",
          padding: "20px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1
          style={{
            fontSize: "20px",
            fontWeight: "800",
            color: "#111",
            letterSpacing: "-0.02em",
          }}
        >
          gym
        </h1>
        <button
          onClick={signOut}
          style={{
            fontSize: "13px",
            color: "#999",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Sign out
        </button>
      </div>

      <div style={{ maxWidth: "600px", margin: "0 auto", padding: "24px" }}>
        {/* Page title + new button */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "11px",
                color: "#999",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: "4px",
              }}
            >
              Your Programs
            </p>
            <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#111" }}>
              Programs
            </h2>
          </div>
          <button
            onClick={() => setShowNewProgram(true)}
            style={{
              background: "#111",
              color: "#fff",
              border: "none",
              borderRadius: "10px",
              padding: "10px 18px",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            + New
          </button>
        </div>

        {/* New program form */}
        {showNewProgram && (
          <div
            style={{
              background: "#fff",
              border: "1px solid #f0f0f0",
              borderRadius: "14px",
              padding: "20px",
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "#111",
                marginBottom: "12px",
              }}
            >
              New Program
            </p>
            <input
              autoFocus
              placeholder="e.g. Push / Pull / Legs"
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createProgram()}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #eee",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
                color: "#111",
                marginBottom: "12px",
                boxSizing: "border-box",
              }}
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={createProgram}
                disabled={loading || !programName.trim()}
                style={{
                  flex: 1,
                  background: "#111",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  opacity: !programName.trim() ? 0.4 : 1,
                }}
              >
                {loading ? "..." : "Create"}
              </button>
              <button
                onClick={() => {
                  setShowNewProgram(false);
                  setProgramName("");
                }}
                style={{
                  flex: 1,
                  background: "#f5f5f5",
                  color: "#111",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {programs.length === 0 && !showNewProgram && (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <p
              style={{
                fontSize: "15px",
                fontWeight: "600",
                color: "#111",
                marginBottom: "8px",
              }}
            >
              No programs yet
            </p>
            <p style={{ fontSize: "14px", color: "#999" }}>
              Create your first program to get started.
            </p>
          </div>
        )}

        {/* Programs list */}
        {programs.map((program) => (
          <div
            key={program.id}
            style={{
              background: "#fff",
              border: "1px solid #f0f0f0",
              borderRadius: "14px",
              marginBottom: "12px",
              overflow: "hidden",
            }}
          >
            {/* Program header */}
            <div
              style={{
                padding: "18px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "2px",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: "#111",
                    }}
                  >
                    {program.name}
                  </h3>
                  {program.is_active && (
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: "600",
                        background: "#f0fdf4",
                        color: "#16a34a",
                        border: "1px solid #bbf7d0",
                        borderRadius: "6px",
                        padding: "2px 8px",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    >
                      Active
                    </span>
                  )}
                </div>
                <p style={{ fontSize: "12px", color: "#999" }}>
                  {program.program_days?.length ?? 0} days
                </p>
              </div>
              <a
                href={`/programs/${program.id}`}
                style={{
                  fontSize: "13px",
                  color: "#111",
                  fontWeight: "600",
                  textDecoration: "none",
                  background: "#f5f5f5",
                  borderRadius: "8px",
                  padding: "8px 14px",
                }}
              >
                Edit →
              </a>
            </div>

            {/* Days preview */}
            {program.program_days?.length > 0 && (
              <div style={{ borderTop: "1px solid #f5f5f5" }}>
                {program.program_days.map((day) => (
                  <div key={day.id}>
                    <button
                      onClick={() =>
                        setOpenDay(openDay === day.id ? null : day.id)
                      }
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px 20px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        borderTop: "1px solid #f9f9f9",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "#333",
                        }}
                      >
                        {day.label}
                      </span>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <span style={{ fontSize: "12px", color: "#bbb" }}>
                          {day.program_exercises?.length ?? 0} exercises
                        </span>
                        <span style={{ fontSize: "11px", color: "#ccc" }}>
                          {openDay === day.id ? "▲" : "▼"}
                        </span>
                      </div>
                    </button>

                    {openDay === day.id && (
                      <div style={{ padding: "0 20px 12px" }}>
                        {day.program_exercises?.length === 0 && (
                          <p
                            style={{
                              fontSize: "13px",
                              color: "#bbb",
                              padding: "8px 0",
                            }}
                          >
                            No exercises yet
                          </p>
                        )}
                        {day.program_exercises?.map((ex) => (
                          <div
                            key={ex.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "8px 0",
                              borderTop: "1px solid #f9f9f9",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "13px",
                                color: "#222",
                                fontWeight: "500",
                              }}
                            >
                              {ex.name}
                            </span>
                            <span style={{ fontSize: "12px", color: "#bbb" }}>
                              {ex.target_sets} × {ex.target_reps} @{" "}
                              {ex.target_weight}lbs
                            </span>
                          </div>
                        ))}
                        <a
                          href={`/programs/${program.id}`}
                          style={{
                            display: "inline-block",
                            marginTop: "10px",
                            fontSize: "12px",
                            color: "#111",
                            fontWeight: "600",
                            background: "#f5f5f5",
                            borderRadius: "8px",
                            padding: "7px 14px",
                            textDecoration: "none",
                          }}
                        >
                          Start Session →
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
