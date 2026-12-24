import { useCallback, useState } from 'react';
import { submitContactMessage } from '../services/contactService';

export function useContactSubmission() {
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [feedback, setFeedback] = useState('');

  const submit = useCallback(async (values) => {
    setStatus('submitting');
    setFeedback('');

    try {
      const result = await submitContactMessage(values);
      setStatus('success');
      setFeedback(result.message);
      return true;
    } catch (error) {
      setStatus('error');
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please email directly.'
      );
      return false;
    }
  }, []);

  const resetStatus = useCallback(() => {
    setStatus('idle');
    setFeedback('');
  }, []);

  return {
    status,
    feedback,
    isSubmitting: status === 'submitting',
    submit,
    resetStatus,
  };
}
