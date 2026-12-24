"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, GraduationCap } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthForm({ mode }: { mode: "join" | "signin" }) {
  const router = useRouter();
  const { state, join, signIn } = useDemo();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const isJoin = mode === "join";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (isJoin) {
      if (name.trim().length < 2 || password.length < 8) {
        setError("Enter your name and a password with at least 8 characters.");
        return;
      }
      if (!join(name, email)) {
        setError("That email already has a demo profile. Sign in instead.");
        return;
      }
    } else if (!signIn(email)) {
      setError("Choose one of the sample student accounts below.");
      return;
    }
    router.push("/");
  }

  return (
    <section className="auth-panel">
      <Link className="auth-back" href="/">
        <ArrowLeft size={15} /> Back to Requests
      </Link>
      <div className="auth-brand">
        <span className="brand-mark">O</span>
        <span>Openhour</span>
      </div>
      <p className="eyebrow">Peer course help</p>
      <h1>{isJoin ? "Join the discussion" : "Welcome back"}</h1>
      <p className="auth-description">{isJoin ? "Create a demo profile to ask and answer course questions." : "Sign in to return to your course discussions."}</p>

      <form className="auth-form" onSubmit={submit}>
        {isJoin ? (
          <>
            <label className="form-label" htmlFor="auth-name">Name</label>
            <Input autoComplete="name" id="auth-name" onChange={(event) => setName(event.target.value)} required value={name} />
          </>
        ) : null}
        <label className="form-label" htmlFor="auth-email">Email</label>
        <Input autoComplete="email" id="auth-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
        <label className="form-label" htmlFor="auth-password">Password</label>
        <Input
          autoComplete={isJoin ? "new-password" : "current-password"}
          id="auth-password"
          minLength={isJoin ? 8 : undefined}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {!isJoin ? (
          <div className="sample-account-list">
            <span>Demo accounts</span>
            <div className="sample-account-buttons">
              {state.students.map((student) => (
                <button key={student.id} onClick={() => setEmail(student.email)} type="button">{student.name.split(" ")[0]}</button>
              ))}
            </div>
            <small>Any password works in this prototype. Passwords are not stored.</small>
          </div>
        ) : null}
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <Button className="auth-submit" type="submit">
          {isJoin ? "Create demo profile" : "Sign in"} <ArrowUpRight size={17} />
        </Button>
      </form>
      <p className="auth-switch">
        {isJoin ? "Already have a demo profile?" : "New to Openhour?"}{" "}
        <Link href={isJoin ? "/signin" : "/join"}>{isJoin ? "Sign in" : "Join"}</Link>
      </p>
      <div className="auth-campus"><GraduationCap size={14} /> Student prototype</div>
    </section>
  );
}