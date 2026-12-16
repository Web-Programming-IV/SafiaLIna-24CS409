import { useState } from 'react';

const INITIAL_VALUES = {
  name: '',
  email: '',
  topic: '',
  message: '',
};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = ['Order question', 'Product information', 'Account support', 'Other'];

function validate(values) {
  const errors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Enter your name using at least 2 characters.';
  } else if (values.name.trim().length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!TOPICS.includes(values.topic)) {
    errors.topic = 'Choose a support topic.';
  }

  const messageLength = values.message.trim().length;
  if (messageLength < 20) {
    errors.message = 'Message must contain at least 20 characters.';
  } else if (messageLength > 500) {
    errors.message = 'Message must be 500 characters or fewer.';
  }

  return errors;
}

function FieldError({ id, children }) {
  return children ? <p className="field-error" id={id}>{children}</p> : null;
}

function RequestForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [status, setStatus] = useState('idle');

  const errors = validate(values);
  const visibleError = (field) => (touched[field] || hasSubmitted ? errors[field] : '');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setStatus('idle');
  };

  const handleBlur = (event) => {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setHasSubmitted(true);
    setTouched({ name: true, email: true, topic: true, message: true });

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      const firstInvalidField = Object.keys(nextErrors)[0];
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    setStatus('success');
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setTouched({});
    setHasSubmitted(false);
    setStatus('idle');
  };

  return (
    <form className="support-form" onSubmit={handleSubmit} noValidate>
      {status === 'error' && (
        <div className="form-alert" role="alert">
          Please correct the marked fields before submitting your request.
        </div>
      )}
      {status === 'success' && (
        <div className="form-success" role="status">
          <strong>Your request is ready.</strong>
          <span>This validation demo does not send or store your information.</span>
        </div>
      )}

      <div className="field-grid">
        <div className="field">
          <label htmlFor="name">Full name <span aria-hidden="true">*</span></label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(visibleError('name'))}
            aria-describedby={visibleError('name') ? 'name-error' : undefined}
            placeholder="How should we address you?"
          />
          <FieldError id="name-error">{visibleError('name')}</FieldError>
        </div>

        <div className="field">
          <label htmlFor="email">Email address <span aria-hidden="true">*</span></label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(visibleError('email'))}
            aria-describedby={visibleError('email') ? 'email-error' : undefined}
            placeholder="you@example.com"
          />
          <FieldError id="email-error">{visibleError('email')}</FieldError>
        </div>
      </div>

      <div className="field">
        <label htmlFor="topic">What can we help with? <span aria-hidden="true">*</span></label>
        <select
          id="topic"
          name="topic"
          value={values.topic}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(visibleError('topic'))}
          aria-describedby={visibleError('topic') ? 'topic-error' : undefined}
        >
          <option value="">Select a topic</option>
          {TOPICS.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
        </select>
        <FieldError id="topic-error">{visibleError('topic')}</FieldError>
      </div>

      <div className="field">
        <div className="label-row">
          <label htmlFor="message">Your message <span aria-hidden="true">*</span></label>
          <span className="character-count">{values.message.length}/500</span>
        </div>
        <textarea
          id="message"
          name="message"
          rows="5"
          maxLength="600"
          value={values.message}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(visibleError('message'))}
          aria-describedby={visibleError('message') ? 'message-error message-hint' : 'message-hint'}
          placeholder="Tell us a little more about your request..."
        />
        <FieldError id="message-error">{visibleError('message')}</FieldError>
        <p className="field-hint" id="message-hint">Please use 20 to 500 characters.</p>
      </div>

      <div className="form-actions">
        <button className="primary-button" type="submit">Review request</button>
        <button className="secondary-button" type="button" onClick={handleReset}>Clear form</button>
      </div>
      <p className="form-note">Required fields are marked with an asterisk. Your entries stay in this browser.</p>
    </form>
  );
}

export default RequestForm;
