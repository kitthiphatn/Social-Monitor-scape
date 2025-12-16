import './index.css'
import { useState, useEffect } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import UseToken from '@utils/Token'
import UserService from '@services/userService'
import UserTable from '@components/User/UserTable'
import UserCreateModal from '@components/User/UserCreateModal'

const userService = new UserService()
let token

export default function UserManage() {
  const { getToken } = UseToken()

  const [users, setUsers] = useState([])
  const [showAddUserModal, setShowAddUserModal] = useState(false)

  useEffect(() => {
    token = getToken()
    getUser()
  }, [])

  const getUser = async () => {
    const usersRes = await userService.getUsers(token)
    setUsers(usersRes)
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Users
        </Breadcrumb.Item>
      </Breadcrumb>
      <UserCreateModal
        token={token}
        showAddUserModal={showAddUserModal}
        setShowAddUserModal={setShowAddUserModal}
        getUser={getUser}
      />
      <div className='user-manage-container'>
        <div className='add-user-container'>
          <a
            className='btn btn-outline-success btn-sm add-user-btn'
            onClick={() => setShowAddUserModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่มผู้ใช้งานระบบ
          </a>
        </div>

        <Tabs className='user-manage-react-tabs'>
          <TabList>
            <Tab key='user'>
              <span>ผู้ดูแลทั้งหมด({users.length})</span>
            </Tab>
            <Tab key='etc'>
              <span>เพิ่มเติม</span>
            </Tab>
          </TabList>
          <TabPanel key='user'>
            <UserTable token={token} users={users} getUser={getUser} />
          </TabPanel>
          <TabPanel key='etc'>
            ----------------เพิ่มเติม----------------
          </TabPanel>
        </Tabs>
      </div>
    </>
  )
}
