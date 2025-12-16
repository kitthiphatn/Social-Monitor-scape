import { useState, useEffect } from 'react';

export default function UseToken(setIsLoading) {
  const [token, setToken] = useState();
  const [user, setUser] = useState();
  useEffect(() => {
    getUser();
  }, []);

  const getUser = () => {
    const user = localStorage.getItem('user');
    setUser(JSON.parse(user));
    return JSON.parse(user);
  };
  const getToken = () => {
    const user = getUser();
    return user?.token;
  };
  const forceLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    window.location.reload();
  };
  const saveToken = (userToken) => {
    localStorage.setItem('token', userToken.token);
    localStorage.setItem('user', JSON.stringify(userToken));
    setToken(userToken.token);
  };
  const getRole = () => {
    return user?.role;
  };
  const isUserSystem = () => {
    return user?.role === 'system';
  };
  const isUserAdmin = () => {
    return user?.role === 'system';
  };
  const isUserSystemOrAdmin = () => {
    return user?.role === 'system' || user?.role === 'admin';
  };
  return {
    token,
    getUser,
    forceLogout,
    setToken: saveToken,
    getRole,
    isUserSystem,
    isUserAdmin,
    isUserSystemOrAdmin,
    getToken,
  };
}
