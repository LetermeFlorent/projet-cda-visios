import { useEffect, useRef } from 'react';

// Petite fenêtre "Êtes-vous sûr ?" qui remplace window.confirm.
// onAnswer(true) si l'utilisateur confirme, onAnswer(false) s'il annule ou ferme.
export default function Confirm({ title, text, button, onAnswer }) {
  const dialog = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  // Le formulaire "dialog" ferme la fenêtre et met la valeur du bouton cliqué dans returnValue.
  return (
    <dialog ref={dialog} className="modal modal-small" role="alertdialog" onClose={() => onAnswer(dialog.current.returnValue === 'ok')}>
      <form method="dialog" className="confirm">
        <h3>{title}</h3>
        <p className="muted">{text}</p>
        <div className="confirm-actions">
          <button value="cancel" autoFocus>Annuler</button>
          <button value="ok" className="danger">{button}</button>
        </div>
      </form>
    </dialog>
  );
}
