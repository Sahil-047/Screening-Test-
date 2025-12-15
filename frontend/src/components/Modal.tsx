import { ReactNode, useEffect } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm transition-opacity duration-300"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-notion-bg rounded-xl text-left overflow-hidden shadow-notion-card-hover transform transition-all duration-300 sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full border border-notion-border animate-scale-in relative z-10">
          <div className="bg-notion-bg px-6 pt-5 pb-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold text-notion-text">{title}</h3>
              <button
                onClick={onClose}
                className="text-notion-text-tertiary hover:text-notion-text hover:bg-notion-bg-hover focus:outline-none rounded-md p-2 transition-all duration-200"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-2">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Modal
