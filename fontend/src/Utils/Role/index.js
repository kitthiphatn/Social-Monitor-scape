export default function UseRole() {
  const roles = [
    { key: 'system', value: 'System Admin' },
    { key: 'admin', value: 'ผู้ดูแลระบบ' },
    { key: 'adminViewer', value: 'ผู้บังคับบัญชา' },
    { key: 'user', value: 'ผู้ใช้งานระบบ' },
  ];

  const getRoleLabel = (role) => {
    switch (role) {
      case 'system':
        return 'System Admin';
      case 'admin':
        return 'ผู้ดูแลระบบ';
      case 'adminViewer':
        return 'ผู้บังคับบัญชา';
      case 'user':
        return 'ผู้ใช้งานระบบ';
    }
  };

  return {
    roles,
    getRoleLabel,
  };
}
