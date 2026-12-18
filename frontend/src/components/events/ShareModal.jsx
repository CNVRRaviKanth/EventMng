import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import Modal from '../common/Modal';
import { useToast } from '../../context/ToastContext';

export default function ShareModal({ event, isOpen, onClose }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!event) return null;
  const shareUrl = `${window.location.origin}/events/${event.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast('Event link copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed. Please copy the link manually.', 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Event">
      <p className="text-muted mb-4" style={{ fontSize: '0.92rem' }}>
        Invite friends to <strong>{event.title}</strong>
      </p>
      <div className="flex gap-2 mb-4">
        <input type="text" readOnly value={shareUrl} className="form-input" />
        <button type="button" className="btn btn-primary" onClick={handleCopy}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
        <a
          className="btn btn-sm btn-outline"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(event.title)}&url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noreferrer"
        >
          Share on X
        </a>
        <a
          className="btn btn-sm btn-outline"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noreferrer"
        >
          Share on LinkedIn
        </a>
        <a
          className="btn btn-sm btn-outline"
          href={`mailto:?subject=${encodeURIComponent(event.title)}&body=${encodeURIComponent(`Check out this event: ${shareUrl}`)}`}
        >
          Share via Email
        </a>
      </div>
    </Modal>
  );
}
