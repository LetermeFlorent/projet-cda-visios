import { useEffect, useState } from 'react';
import { api } from '../api.js';

// lecture d'un fichier, résumé puis texte
export default function FileView({ id }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', `/api/me/files/${id}`).then(setFile).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p role="alert" className="alert">{error}</p>;
  if (!file) return <p>Chargement...</p>;

  const text = [file.summary && `Résumé : ${file.summary}`, file.content].filter(Boolean).join('\n\n');
  const link = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));

  return (
    <>
      {file.summary && <p><strong>Résumé :</strong> {file.summary}</p>}
      {file.content && <p className="transcript">{file.content}</p>}
      <a className="tone tone-blue" href={link} download={`${file.title}.txt`}>Télécharger</a>
    </>
  );
}
