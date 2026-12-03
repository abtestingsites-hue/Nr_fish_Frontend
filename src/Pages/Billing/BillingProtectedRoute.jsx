import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../../Context/AppContext';
import LoadingScreen from '../../Components/LoadingScreen';

const BillingProtectedRoute = ({ children }) => {
  const { axios } = useAppContext();
  const [checked, setChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let mounted = true;
    axios
      .get('/api/seller/billing-is-auth')
      .then(({ data }) => {
        if (mounted) {
          setAuthorized(Boolean(data.success));
          setChecked(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setAuthorized(false);
          setChecked(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, [axios]);

  if (!checked) {
    return <LoadingScreen />;
  }

  if (!authorized) {
    return <Navigate to="/billing/login" replace />;
  }

  return children;
};

export default BillingProtectedRoute;
