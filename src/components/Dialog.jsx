import { useEffect, useRef } from 'react'

export default function Dialog({ title, onClose, children }) {
    const ref = useRef(null)
    useEffect(() => {
        const dialog = ref.current
        dialog.showModal()
        return () => dialog.close()
    }, [])

    return (
        <dialog
            ref={ref}
            aria-label={title}
            onCancel={onClose}
            onClick={(e) => e.target === ref.current && onClose()}
        >
            <div className="dialog-header">
                <h2>{title}</h2>
                <button type="button" aria-label="Close" onClick={onClose}>×</button>
            </div>
            <div className="dialog-body">{children}</div>
        </dialog>
    )
}
