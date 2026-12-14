import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// fenêtre dialog avec titre et croix
export default function Modal({ title, icon, intro, wide, onClose, children }) {
  const dialog = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    // on ignore le close d'une fenêtre enfant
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
