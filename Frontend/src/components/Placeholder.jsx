export default function Placeholder({ title, note }) {
  return <div className="card empty"><h1>{title}</h1><p className="muted">{note}</p></div>;
}
