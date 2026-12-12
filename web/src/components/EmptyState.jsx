import Icon from './Icon.jsx';

// Message centré quand une liste est vide : une icône dans un rond qui pulse, un titre, une explication.
export default function EmptyState({ title, text }) {
  return (
    <div className="empty">
      <span className="featured"><Icon name="camera" size={24} /></span>
      <p className="empty-title">{title}</p>
      <p>{text}</p>
    </div>
  );
}
