"use client";

import { useState } from "react";
import { Icons } from "./Icons";

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("sora@demodev.kr");
  const [pw, setPw] = useState("••••••••••");

  return (
    <div className="login-shell" data-screen-label="01 Login">
      <div className="login-hero">
        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.16)",
            display: "grid", placeItems: "center",
            color: "#fff", fontWeight: 800, letterSpacing: "-0.04em",
          }}>
            <Icons.Logo size={20} />
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>todo</span>
        </div>

        <div style={{ position: "relative", zIndex: 1, maxWidth: 460 }}>
          <div className="t-display-04" style={{ color: "#fff", lineHeight: 1.15, marginBottom: 20, fontSize: 44 }}>
            오늘 할 일에<br />
            <span style={{ color: "var(--color-accent)" }}>온전히</span> 집중하세요.
          </div>
          <p style={{ color: "rgba(255,255,255,0.72)", fontSize: 16, lineHeight: 1.6, fontWeight: 400 }}>
            할 일, 마감일, 우선순위 — 흩어진 메모를 하나의 흐름으로.<br />
            매일 아침 가장 중요한 한 가지부터 시작하세요.
          </p>

          <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { n: "01", t: "받은편지함부터 비우기" },
              { n: "02", t: "오늘 일에 집중하기" },
              { n: "03", t: "지연된 일은 다시 계획하기" },
            ].map((s) => (
              <div key={s.n} style={{ display: "flex", alignItems: "center", gap: 14, color: "rgba(255,255,255,0.85)" }}>
                <span style={{
                  fontSize: 12, fontWeight: 600,
                  width: 28, height: 28, borderRadius: 99,
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  display: "grid", placeItems: "center",
                  fontVariantNumeric: "tabular-nums",
                }}>{s.n}</span>
                <span style={{ fontSize: 15, fontWeight: 500 }}>{s.t}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 1, fontSize: 12, color: "rgba(255,255,255,0.45)" }}>
          © 2026 todo · Made by demodev
        </div>
      </div>

      <div className="login-form-side">
        <form className="login-form" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "var(--color-accent)", color: "#fff",
              display: "grid", placeItems: "center",
            }}>
              <Icons.Logo size={18} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em" }}>todo</span>
          </div>

          <div>
            <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.015em" }}>다시 만나서 반가워요</h2>
            <p style={{ marginTop: 8, fontSize: 14, color: "var(--muted-foreground)" }}>
              계정에 로그인하고 오늘 할 일을 이어가세요.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>이메일</label>
              <input
                className="tx-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{ height: 48, borderRadius: 10 }}
              />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600 }}>비밀번호</label>
                <a href="#" style={{ fontSize: 12, color: "var(--color-accent)", textDecoration: "none", fontWeight: 600 }}>
                  비밀번호 찾기
                </a>
              </div>
              <input
                className="tx-input"
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="••••••••"
                style={{ height: 48, borderRadius: 10 }}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              height: 48, borderRadius: 10, border: "none",
              background: "var(--color-accent)", color: "#fff",
              fontSize: 15, fontWeight: 700,
              cursor: "pointer", letterSpacing: "-0.01em",
              transition: "background 120ms",
            }}
            onMouseDown={(e) => (e.currentTarget.style.background = "var(--color-accent-hover)")}
            onMouseUp={(e) => (e.currentTarget.style.background = "var(--color-accent)")}
          >
            로그인
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--muted-foreground)", fontSize: 12 }}>
            <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
            또는
            <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
          </div>

          <button type="button" className="naver-btn" onClick={onLogin}>
            <span className="naver-mark">N</span>
            네이버로 시작하기
          </button>

          <p style={{ marginTop: 8, fontSize: 13, color: "var(--muted-foreground)", textAlign: "center" }}>
            아직 계정이 없으신가요?{" "}
            <a href="#" style={{ color: "var(--color-accent)", fontWeight: 600, textDecoration: "none" }}>
              회원가입
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
