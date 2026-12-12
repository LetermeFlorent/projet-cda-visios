// Rangée d'onglets à l'intérieur d'une carte : l'onglet choisi est souligné.
// "tabs" est une liste de paires [clé, texte affiché].
export default function Tabs({ tabs, current, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(([key, label]) => (
        <button key={key} role="tab" aria-selected={current === key} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}
