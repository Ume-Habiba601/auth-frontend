import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Input with an icon on the left. Pass type="password" to get a show/hide button.
export default function Field({ icon: Icon, label, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-box">
        {Icon && <Icon size={18} className="field-icon" />}
        <input type={isPassword && show ? 'text' : type} {...props} />
        {isPassword && (
          <button
            type="button"
            className="eye"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
    </label>
  );
}
