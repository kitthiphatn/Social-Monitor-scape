import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseRole from '@utils/Role'
import UseToast from '@utils/Toast'
import UserService from '@services/userService'

const userService = new UserService()

export default function UserCreateModal({
  token,
  showAddUserModal,
  setShowAddUserModal,
  getUser,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { roles } = UseRole()

  const [role, setRole] = useState('admin')
  const [rankAbbrName, setRankAbbrName] = useState()
  const [fullName, setFullName] = useState()
  const [userName, setUserName] = useState()
  const [password, setPassword] = useState()
  const [email, setEmail] = useState()
  const [unit, setUnit] = useState()

  useEffect(async () => {}, [])

  const handleClose = () => {
    setShowAddUserModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await userService.createUser(token, {
      role,
      rankAbbrName,
      fullName,
      userName,
      password,
      email,
      unit,
    })
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      getUser()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddUserModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่มผู้ใช้งานระบบ</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={2}>
                  <Form.Group as={Col}>
                    <Form.Label>บทบาท :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={role}
                      onChange={(e) => {
                        setRole(e.target.value)
                      }}>
                      {roles.map((role) => (
                        <option value={role.key}>{role.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setRankAbbrName(e.target.value)
                    }}>
                    <Form.Label>คำนำหน้า :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFullName(e.target.value)}>
                    <Form.Label>ชื่อ - นามสกุล :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setUserName(e.target.value)}>
                    <Form.Label>ชื่อผู้ใช้ :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPassword(e.target.value)}>
                    <Form.Label>รหัสผ่าน :</Form.Label>
                    <Form.Control required placeholder='******' />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setEmail(e.target.value)}>
                    <Form.Label>อีเมล :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setUnit(e.target.value)}>
                    <Form.Label>หน่วย :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant='secondary' onClick={handleClose}>
                ปิด
              </Button>
              <Button variant='primary' type='submit'>
                บันทึก
              </Button>
            </Modal.Footer>
          </Form>
        </>
      </Modal>
    </>
  )
}
