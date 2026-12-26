import React from 'react';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #db2777, #e11d48)',
  'linear-gradient(135deg, #d97706, #ea580c)',
  'linear-gradient(135deg, #7c3aed, #6366f1)',
];

/**
 * Deterministic gradient index based on username so each user keeps a consistent color.
 */
function getGradientForUser(username = '') {
  let hash = 0;
  for (let i = 0; i < username.length; i += 1) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

/**
 * Reusable circular avatar displaying user initials.
 */
function UserAvatar({ username = '?', size = 'md' }) {
  const initials = username ? username.slice(0, 2) : '?';
  const sizeClass = size === 'sm' ? 'tp-avatar tp-avatar-sm' : 'tp-avatar';

  return (
    <div
      className={sizeClass}
      style={{ background: username === '?' ? '#94a3b8' : getGradientForUser(username) }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export default UserAvatar;
