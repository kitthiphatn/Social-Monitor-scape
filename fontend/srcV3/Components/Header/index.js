import './index.css'
import React from 'react'
import { Navbar, Container, Nav, NavDropdown } from 'react-bootstrap'
import { useEffect, useState } from 'react'
import UseToken from '@utils/Token'
import UseRole from '@utils/Role'

export default function Header({ forceLogout }) {
  const { getUser, getRole } = UseToken()
  const { getRoleLabel } = UseRole()
  const [user, setUser] = useState()
  const [label, setLabel] = useState()
  const [profileRedirect, setProfileRedirect] = useState()
  const [navClass, setNavClass] = useState()
  const role = getRole()

  useEffect(() => {
    const userRef = getUser()
    setUser(userRef)
    const todayDate = new Date()
    const tokenDate = new Date(userRef?.tokenExpiredAt)
    if (todayDate > tokenDate) forceLogout()
  }, [])

  useEffect(() => {
    setLabel(
      `${user?.rankAbbrName}${user?.fullName}|${user?.unit}|${getRoleLabel(
        role,
      )}`,
    )
    switch (role) {
      case 'system':
        setProfileRedirect(`system/users`)
        setNavClass('system')
        break
      case 'admin':
        setProfileRedirect(`admin/${user?._id}`)
        setNavClass('admin')
        break
      case 'adminViewer':
        setProfileRedirect(`admin/${user?._id}`)
        setNavClass('admin')
        break
      case 'user':
        setProfileRedirect(`units/${user?._id}`)
        setNavClass('user')
        break
      default:
        break
    }
  }, [user])

  function onLogout() {
    forceLogout()
  }

  const onProfileClick = () => {
    window.location.pathname = profileRedirect
  }

  return (
    <Navbar collapseOnSelect expand='lg' className={navClass} variant='dark'>
      <Container>
        <Navbar.Brand href='/dashboard'>SOCIAL MONITOR ({label})</Navbar.Brand>
        <Navbar.Toggle aria-controls='responsive-navbar-nav' />
        <Navbar.Collapse id='responsive-navbar-nav'>
          <Nav className='me-auto'>
            {/* <Nav.Link href="#features">Course</Nav.Link> */}
          </Nav>
          <Nav>
            <NavDropdown title='อื่นๆ' id='collasible-nav-dropdown'>
              <NavDropdown.Item onClick={onProfileClick}>
                โปรไฟล์
              </NavDropdown.Item>
              <NavDropdown.Item href='#action/3.3'>Something</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={onLogout}>ออกจากระบบ</NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

Header.propTypes = {}

Header.defaultProps = {}
