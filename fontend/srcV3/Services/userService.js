import { sha256 } from 'js-sha256';
class UserService {
  login({ userName, password }) {
    return new Promise(async (resolve, reject) => {
      const rawPassword = password;
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userName,
          rawPassword,
          password: sha256(password),
        }),
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err));
    });
  }

  getUsers(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/users`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err));
    });
  }

  createUser(token, data) {
    if (data.password) data.password = sha256(data.password);

    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
        body: JSON.stringify({ ...data }),
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err));
    });
  }

  editUser(token, id, data) {
    if (data.password) data.password = sha256(data.password);

    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/users/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
        body: JSON.stringify({ ...data }),
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err));
    });
  }

  deleteUser(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/users/${id}`, {
        method: 'DELETE',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err));
    });
  }
}

export default UserService;
