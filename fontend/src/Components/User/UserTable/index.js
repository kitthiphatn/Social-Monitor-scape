import './index.css'
import { useState } from 'react'
import Table from 'react-bootstrap/Table'
import UserEditModal from '@components/User/UserEditModal'
import UseRole from '@utils/Role'

export default function UserTable({ token, users, getUser }) {
  const { getRoleLabel } = UseRole()

  const [showUserEditModal, setShowUserEditModal] = useState(false)
  const [userChange, setUserChange] = useState()
  function handleUserEditmModalShow(user) {
    setUserChange(user)
    setShowUserEditModal(true)
  }
  return (
    <>
      <UserEditModal
        token={token}
        user={userChange}
        showUserEditModal={showUserEditModal}
        setShowUserEditModal={setShowUserEditModal}
        getUser={getUser}
      />
      <Table striped hover>
        <thead className='bgvi'>
          <tr>
            <th>#</th>
            <th>ยศ</th>
            <th>ชื่อ-นามสกุล</th>
            <th>ชื่อผู้ใช้</th>
            <th>นขต.ทอ.</th>
            <th>บทบาท</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr
              key={index}
              onClick={() => {
                handleUserEditmModalShow(user)
              }}>
              <td className={user?.airforceId}> {index + 1} </td>
              <td className='rank-abbrName'>{user?.rankAbbrName}</td>
              <td className='full-name'>{user?.fullName}</td>
              <td className='email'>{user?.userName}</td>
              <td className='unit'>{user?.unit}</td>
              <td className='role'>{getRoleLabel(user?.role)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  )
}
