import { useId, useRef } from 'react';
import { useDialogBehavior } from '../../hooks/useDialogBehavior';
import { createPortal } from 'react-dom';
import { X, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button, IconButton } from './Button';

const MODAL_SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

/** Diálogo centrado. `footer` recibe los botones de acción. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', initialFocusRef, className, bodyClassName }) {
  const panelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useDialogBehavior(open, onClose, panelRef, initialFocusRef);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fundido bg-velo/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92vh] w-full animate-aparecer flex-col overflow-hidden rounded-t-band bg-superficie text-tinta shadow-modal sm:rounded-band',
          MODAL_SIZES[size],
          className
        )}
      >
        <div className="flex items-start gap-3 px-6 pb-2 pt-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="font-display text-titulo-2 font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-cuerpo-sm text-tinta-2">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Cerrar" icon={X} onClick={onClose} className="-mr-2 -mt-1" />
        </div>
        <div className={cn('flex-1 overflow-y-auto px-6 pb-6 pt-3', bodyClassName)}>{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-linea bg-superficie-2 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/** Hoja lateral derecha (formularios de registro). En móvil ocupa toda la pantalla. */
export function Sheet({ open, onClose, title, description, children, footer, initialFocusRef, as: Body = 'div', bodyProps }) {
  const panelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useDialogBehavior(open, onClose, panelRef, initialFocusRef);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 animate-fundido bg-velo/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <Body
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="relative flex h-full w-full max-w-[460px] animate-entrar-derecha flex-col bg-superficie text-tinta shadow-modal sm:rounded-l-band"
        {...bodyProps}
      >
        <div className="flex items-start gap-3 border-b border-linea px-6 py-5">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="font-display text-titulo-2 font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-cuerpo-sm text-tinta-3">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Cerrar" icon={X} onClick={onClose} className="-mr-2" />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-linea px-6 py-4">{footer}</div>}
      </Body>
    </div>,
    document.body
  );
}

/** Confirmación de una acción. `tone="danger"` para acciones destructivas. */
export function ConfirmDialog({ open, title, description, confirmLabel = 'Aceptar', cancelLabel = 'Cancelar', tone = 'danger', loading = false, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      size="sm"
      initialFocusRef={cancelRef}
      bodyClassName="hidden"
      footer={
        <>
          <Button ref={cancelRef} variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} icon={tone === 'danger' ? Trash2 : undefined} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
