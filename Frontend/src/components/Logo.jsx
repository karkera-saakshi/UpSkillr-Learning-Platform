import { Link } from "react-router-dom";

export default function Logo({ to = "/" }) {
  return (
    <Link to={to} className="logo" aria-label="UpSkillr home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#226192" />
        <path d="M9 22l7-12 7 12" fill="none" stroke="#EAE6DE" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16" cy="23" r="2" fill="#EF8557" />
      </svg>
      <span>Up<b>Skillr</b></span>
    </Link>
  );
}
