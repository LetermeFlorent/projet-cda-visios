import { useState } from 'react';

// texte et résumé, au moins un (R11)
export default function RecordChoice({ button, onSend }) {
  const [transcript, setTranscript] = useState(true);
  const [summary, setSummary] = useState(true);

  return (
    <span className="checks">
      <label className="check">
        <input type="checkbox" checked={transcript} onChange={(e) => setTranscript(e.target.checked)} />
        Texte
      </label>
      <label className="check">
        <input type="checkbox" checked={summary} onChange={(e) => setSummary(e.target.checked)} />
        Résumé
      </label>
      <button className="primary" disabled={!transcript && !summary} onClick={() => onSend({ transcript, summary })}>
        {button}
      </button>
    </span>
  );
}
