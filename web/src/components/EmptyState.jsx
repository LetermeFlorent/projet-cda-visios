import Icon from './Icon.jsx';

// message quand la liste est vide
export default function EmptyState({ title, text }) {
  return (
    <div className="empty">
      <span className="featured"><Icon name="camera" size={24} /></span>
      <p className="empty-title">{title}</p>
      <p>{text}</p>
    </div>
  );
}
