import { toast } from 'react-toastify';

export default function UseToast() {
  const errorNotify = (msg) => {
    toast.error(msg, {
      theme: 'dark',
    });
  };

  const successNotify = (msg) => {
    toast.success(msg, {
      theme: 'dark',
    });
  };
  return {
    errorNotify,
    successNotify,
  };
}
