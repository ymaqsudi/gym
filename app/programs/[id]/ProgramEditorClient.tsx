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

type NewExercise = {
  name: string;
  target_sets: string;
  target_reps: string;
  target_weight: string;
};

const emptyExercise = (): NewExercise => ({
  name: "",
  target_sets: "3",
  target_reps: "8",
  target_weight: "",
});

export default function ProgramEditorClient({ program }: { program: Program }) {
  const router = useRouter();
  const [days, setDays] = useState<Day[]>(
    [...program.program_days].sort((a, b) => a.position - b.position),
  );
  const [openDay, setOpenDay] = useState<string | null>(days[0]?.id ?? null);
  const [newDayLabel, setNewDayLabel] = useState("");
  const [showNewDay, setShowNewDay] = useState(false);
  const [newExercise, setNewExercise] = useState<Record<string, NewExercise>>(
    {},
  );
  const [showNewExercise, setShowNewExercise] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const addDay = async () => {
    if (!newDayLabel.trim()) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("program_days")
      .insert({
        program_id: program.id,
        label: newDayLabel.trim(),
        position: days.length,
      })
      .select()
      .single();

    if (!error && data) {
      const newDay: Day = { ...data, program_exercises: [] };
      setDays((prev) => [...prev, newDay]);
      setOpenDay(data.id);
      setNewDayLabel("");
      setShowNewDay(false);
    }

    setLoading(false);
  };

  const addExercise = async (dayId: string) => {
    const ex = newExercise[dayId];
    if (!ex?.name.trim()) return;
    setLoading(true);

    const day = days.find((d) => d.id === dayId);
    const position = day?.program_exercises?.length ?? 0;

    const { data, error } = await supabase
      .from("program_exercises")
      .insert({
        day_id: dayId,
        name: ex.name.trim(),
        target_sets: parseInt(ex.target_sets) || 3,
        target_reps: parseInt(ex.target_reps) || 8,
        target_weight: parseFloat(ex.target_weight) || 0,
        position,
      })
      .select()
      .single();

    if (!error && data) {
      setDays((prev) =>
        prev.map((d) =>
          d.id !== dayId
            ? d
            : {
                ...d,
                program_exercises: [...(d.program_exercises ?? []), data],
              },
        ),
      );
      setNewExercise((prev) => ({ ...prev, [dayId]: emptyExercise() }));
      setShowNewExercise(null);
    }

    setLoading(false);
  };

  const deleteExercise = async (dayId: string, exerciseId: string) => {
    await supabase.from("program_exercises").delete().eq("id", exerciseId);
    setDays((prev) =>
      prev.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              program_exercises: d.program_exercises.filter(
                (e) => e.id !== exerciseId,
              ),
            },
      ),
    );
  };

  const deleteDay = async (dayId: string) => {
    await supabase.from("program_days").delete().eq("id", dayId);
    setDays((prev) => prev.filter((d) => d.id !== dayId));
    if (openDay === dayId) setOpenDay(null);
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
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => router.push("/programs")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "20px",
              color: "#999",
              padding: "0",
              lineHeight: 1,
            }}
          >
            ←
          </button>
          <h1 style={{ fontSize: "17px", fontWeight: "700", color: "#111" }}>
            {program.name}
          </h1>
        </div>
        {program.is_active && (
          <span
            style={{
              fontSize: "10px",
              fontWeight: "600",
              background: "#f0fdf4",
              color: "#16a34a",
              border: "1px solid #bbf7d0",
              borderRadius: "6px",
              padding: "3px 8px",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Active
          </span>
        )}
      </div>

      <div style={{ maxWidth: "600px", margin: "0 auto", padding: "24px" }}>
        {/* Days */}
        {days.map((day) => (
          <div
            key={day.id}
            style={{
              background: "#fff",
              border: "1px solid #f0f0f0",
              borderRadius: "14px",
              marginBottom: "12px",
              overflow: "hidden",
            }}
          >
            {/* Day header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                borderBottom: openDay === day.id ? "1px solid #f5f5f5" : "none",
              }}
            >
              <button
                onClick={() => setOpenDay(openDay === day.id ? null : day.id)}
                style={{
                  flex: 1,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px 20px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span
                  style={{ fontSize: "15px", fontWeight: "700", color: "#111" }}
                >
                  {day.label}
                </span>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <span style={{ fontSize: "12px", color: "#bbb" }}>
                    {day.program_exercises?.length ?? 0} exercises
                  </span>
                  <span style={{ fontSize: "11px", color: "#ccc" }}>
                    {openDay === day.id ? "▲" : "▼"}
                  </span>
                </div>
              </button>
              <button
                onClick={() => deleteDay(day.id)}
                style={{
                  padding: "16px 16px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "16px",
                  color: "#ddd",
                }}
              >
                ×
              </button>
            </div>

            {/* Exercises */}
            {openDay === day.id && (
              <div style={{ padding: "8px 0" }}>
                {/* Exercise rows */}
                {day.program_exercises?.length === 0 &&
                  showNewExercise !== day.id && (
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#bbb",
                        padding: "12px 20px",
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
                      padding: "10px 20px",
                      borderBottom: "1px solid #f9f9f9",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "14px",
                        color: "#111",
                        fontWeight: "500",
                      }}
                    >
                      {ex.name}
                    </span>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <span style={{ fontSize: "12px", color: "#bbb" }}>
                        {ex.target_sets} × {ex.target_reps} @ {ex.target_weight}
                        lbs
                      </span>
                      <button
                        onClick={() => deleteExercise(day.id, ex.id)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "16px",
                          color: "#ddd",
                          padding: "0",
                        }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}

                {/* New exercise form */}
                {showNewExercise === day.id ? (
                  <div
                    style={{
                      padding: "14px 20px",
                      borderTop:
                        day.program_exercises?.length > 0
                          ? "1px solid #f5f5f5"
                          : "none",
                    }}
                  >
                    <input
                      autoFocus
                      placeholder="Exercise name"
                      value={newExercise[day.id]?.name ?? ""}
                      onChange={(e) =>
                        setNewExercise((prev) => ({
                          ...prev,
                          [day.id]: {
                            ...(prev[day.id] ?? emptyExercise()),
                            name: e.target.value,
                          },
                        }))
                      }
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        border: "1px solid #eee",
                        borderRadius: "8px",
                        fontSize: "14px",
                        outline: "none",
                        color: "#111",
                        marginBottom: "10px",
                        boxSizing: "border-box",
                      }}
                    />
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr",
                        gap: "8px",
                        marginBottom: "12px",
                      }}
                    >
                      {[
                        { key: "target_sets", label: "Sets" },
                        { key: "target_reps", label: "Reps" },
                        { key: "target_weight", label: "Weight (lbs)" },
                      ].map(({ key, label }) => (
                        <div key={key}>
                          <p
                            style={{
                              fontSize: "10px",
                              color: "#bbb",
                              marginBottom: "4px",
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                            }}
                          >
                            {label}
                          </p>
                          <input
                            type="number"
                            placeholder="0"
                            value={(newExercise[day.id] as any)?.[key] ?? ""}
                            onChange={(e) =>
                              setNewExercise((prev) => ({
                                ...prev,
                                [day.id]: {
                                  ...(prev[day.id] ?? emptyExercise()),
                                  [key]: e.target.value,
                                },
                              }))
                            }
                            style={{
                              width: "100%",
                              padding: "9px 10px",
                              border: "1px solid #eee",
                              borderRadius: "8px",
                              fontSize: "14px",
                              outline: "none",
                              color: "#111",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => addExercise(day.id)}
                        disabled={loading || !newExercise[day.id]?.name?.trim()}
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
                          opacity: !newExercise[day.id]?.name?.trim() ? 0.4 : 1,
                        }}
                      >
                        {loading ? "..." : "Add"}
                      </button>
                      <button
                        onClick={() => {
                          setShowNewExercise(null);
                          setNewExercise((prev) => ({
                            ...prev,
                            [day.id]: emptyExercise(),
                          }));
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
                ) : (
                  <button
                    onClick={() => {
                      setShowNewExercise(day.id);
                      setNewExercise((prev) => ({
                        ...prev,
                        [day.id]: prev[day.id] ?? emptyExercise(),
                      }));
                    }}
                    style={{
                      width: "100%",
                      padding: "12px 20px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "13px",
                      color: "#999",
                      fontWeight: "600",
                      textAlign: "left",
                      borderTop:
                        day.program_exercises?.length > 0
                          ? "1px solid #f5f5f5"
                          : "none",
                    }}
                  >
                    + Add Exercise
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {/* New day form */}
        {showNewDay ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #f0f0f0",
              borderRadius: "14px",
              padding: "20px",
              marginBottom: "12px",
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
              New Day
            </p>
            <input
              autoFocus
              placeholder="e.g. Monday — Push"
              value={newDayLabel}
              onChange={(e) => setNewDayLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addDay()}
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
                onClick={addDay}
                disabled={loading || !newDayLabel.trim()}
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
                  opacity: !newDayLabel.trim() ? 0.4 : 1,
                }}
              >
                {loading ? "..." : "Add Day"}
              </button>
              <button
                onClick={() => {
                  setShowNewDay(false);
                  setNewDayLabel("");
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
        ) : (
          <button
            onClick={() => setShowNewDay(true)}
            style={{
              width: "100%",
              padding: "14px",
              background: "#fff",
              border: "1px dashed #e5e5e5",
              borderRadius: "14px",
              cursor: "pointer",
              fontSize: "13px",
              color: "#999",
              fontWeight: "600",
            }}
          >
            + Add Day
          </button>
        )}
      </div>
    </div>
  );
}
