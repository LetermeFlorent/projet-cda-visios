import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// Fenêtre par-dessus la page (balise <dialog> du navigateur), comme dans l'app officielle :
// un en-tête avec le titre et une croix, puis le contenu. Échap ou la croix la ferment.
// "intro" est une phrase qui explique à quoi sert la fenêtre.
// "wide" donne une fenêtre plus large (administration, listes).
export default function Modal({ title, icon, intro, wide, onClose, children }) {
  const dialog = useRef(null);

  // showModal() assombrit le fond et bloque le reste de la page tant que la fenêtre est ouverte.
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    // React fait remonter l'événement "close" d'une fenêtre ouverte à l'intérieur (confirmation) :
    // on ne réagit qu'à la fermeture de celle-ci (e.target === e.currentTarget).
    <dialog
      ref={dialog}
      className={wide ? 'modal modal-wide' : 'modal'}
      onClose={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-head">
        <h3>
          {icon && <Icon name={icon} />}
          {title}
        </h3>
        <button className="btn-icon" aria-label="Fermer" title="Fermer" onClick={() => dialog.current.close()}>
          <Icon name="close" />
        </button>
      </div>
      <div className="modal-body">
        <p className="lead">{intro}</p>
        {children}
      </div>
    </dialog>
  );
}
