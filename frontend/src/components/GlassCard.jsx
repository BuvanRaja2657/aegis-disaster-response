export default function GlassCard({ className = "", children }) {
  return <div className={`glass-card p-4 ${className}`}>{children}</div>;
}
