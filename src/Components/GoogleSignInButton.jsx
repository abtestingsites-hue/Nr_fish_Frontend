import React, { useCallback, useEffect, useRef } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

export const PUBLIC_GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '783130332417-1v7m36inj0hab65p6qg2g0624sr7he71.apps.googleusercontent.com';

/**
 * Reusable Google OAuth Sign-In / Sign-Up widget used across Customer, Admin, Billing, and Delivery Partner portals.
 */
function GoogleSignInButton({
  onCredential,
  disabled = false,
  dividerLabel = 'or continue with Google',
  dividerPosition = 'top', // 'top' | 'bottom' | 'none'
  helperText = '',
  text = 'continue_with',
}) {
  const onCredentialRef = useRef(onCredential);

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  const handleSuccess = useCallback((credentialResponse) => {
    if (credentialResponse?.credential) {
      onCredentialRef.current?.(credentialResponse.credential);
    } else {
      toast.error('Google did not return a valid sign-in token.');
    }
  }, []);

  const handleError = useCallback(() => {
    toast.error('Google Sign-In cancelled or origin not authorized.');
  }, []);

  if (!PUBLIC_GOOGLE_CLIENT_ID) {
    return null;
  }

  const divider = dividerPosition !== 'none' && (
    <div className="relative flex items-center justify-center">
      <div className="border-t border-gray-200 w-full" />
      <span className="bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap">
        {dividerLabel}
      </span>
      <div className="border-t border-gray-200 w-full" />
    </div>
  );

  return (
    <div className="space-y-2.5 pt-1">
      {dividerPosition === 'top' && divider}

      <div className={`flex justify-center ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={handleError}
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

      {dividerPosition === 'bottom' && divider}
    </div>
  );
}

export default GoogleSignInButton;
