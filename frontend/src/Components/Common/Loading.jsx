export default function Loading({ text = 'Loading…' }) {
  return <p className="muted" role="status">{text}</p>;
}
