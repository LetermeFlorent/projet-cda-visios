// cases pour choisir les invités
export default function GuestPicker({ people, chosen, onChange }) {
  function toggle(id) {
    onChange(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
  }

  return (
    <fieldset>
      <legend>Invités</legend>
      <span className="checks">
        {people.map((p) => (
          <label key={p.id} className="check">
            <input type="checkbox" checked={chosen.includes(p.id)} onChange={() => toggle(p.id)} />
            {p.display_name}
          </label>
        ))}
      </span>
    </fieldset>
  );
}
