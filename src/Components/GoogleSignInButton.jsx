import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

/**
 * Reusable Google OAuth Sign-In widget used across Customer, Admin, Billing, and Delivery Partner portals.
 */
function GoogleSignInButton({
  onCredential,
  disabled = false,
  dividerLabel = 'or continue with',
  helperText = '',
  text = 'continue_with',
}) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return null;
  }

  return (
    <div className="space-y-2.5 pt-2">
      <div className="relative flex items-center justify-center">
        <div className="border-t border-gray-200 w-full" />
        <span className="bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap">
          {dividerLabel}
        </span>
        <div className="border-t border-gray-200 w-full" />
      </div>

      <div className={`flex justify-center ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            if (credentialResponse?.credential) {
              onCredential(credentialResponse.credential);
            } else {
              toast.error('Google did not return a valid sign-in token.');
            }
          }}
          onError={() => {
            toast.error('Google Sign-In cancelled or blocked for this origin.');
          }}
          text={text}
          shape="pill"
          size="large"
          width="320"
          theme="outline"
        />
      </div>

      {helperText && (
        <p className="text-[11px] text-center text-gray-500 leading-snug">{helperText}</p>
      )}
    </div>
  );
}

export default GoogleSignInButton;
