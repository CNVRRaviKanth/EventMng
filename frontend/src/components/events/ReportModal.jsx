import { useState } from 'react';
import Modal from '../common/Modal';
import { submitEventReport } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ReportModal({ event, isOpen, onClose }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!event) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to report an event.', 'info');
      return;
    }
    if (!reason.trim()) return;
    setSubmitting(true);
    try {
      await submitEventReport({ eventId: event.id, reason });
      showToast('Report submitted. Admins will review it shortly.', 'success');
      setReason('');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Event">
      <form onSubmit={handleSubmit}>
        <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>
          Let our moderation team know why <strong>{event.title}</strong> should be reviewed.
        </p>
        <div className="form-group">
          <label className="form-label">Reason for reporting</label>
          <textarea
            className="form-textarea"
            placeholder="Describe misleading details, spam, or policy concerns..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </div>
        <div className="flex justify-between gap-2" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-danger" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
