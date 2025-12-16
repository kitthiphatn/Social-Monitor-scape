import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGender from '@utils/Gender'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import FacebookService from '@services/facebookService'

const facebookService = new FacebookService()

export default function TikTokAccountCreateModal({
  token,
  showAddAccountModal,
  setShowAddAccountModal,
  getAccount,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { genders } = UseGender()
  const { groups } = UseGroup()
  groups.shift()

  const [userName, setUserName] = useState()
  const [password, setPassword] = useState()
  const [fullName, setFullName] = useState()
  const [facebookId, setFacebookId] = useState()
  const [facebookXs, setFacebookXs] = useState()
  const [gender, setGender] = useState('M')
  const [age, setAge] = useState()
  const [tel, setTel] = useState()
  const [group, setGroup] = useState('W')
  const [status, setStatus] = useState(true)

  useEffect(async () => {}, [])

  const handleClose = () => {
    setShowAddAccountModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.createAccount(token, {
      userName,
      password,
      fullName,
      facebookId,
      facebookXs,
      gender,
      age,
      tel,
      group,
      status,
    })
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      getAccount()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddAccountModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่มบัญชี TikTok</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setFullName(e.target.value)
                    }}>
                    <Form.Label>ชื่อบัญชี :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setUserName(e.target.value)}>
                    <Form.Label>ชื่อผู้ใช้งาน :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPassword(e.target.value)}>
                    <Form.Label>รหัสผ่าน :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setStatus(e.target.checked)
                    }}>
                    <Form.Label>เปิดใช้งาน :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={status}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setGender(e.target.value)}>
                    <Form.Label>เพศ :</Form.Label>
                    <Form.Control as='select'>
                      {genders.map((gender) => (
                        <option value={gender.key}>{gender.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group as={Col} onChange={(e) => setAge(e.target.value)}>
                    <Form.Label>อายุ :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFacebookId(e.target.value)}>
                    <Form.Label>FacebookId :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFacebookXs(e.target.value)}>
                    <Form.Label>Cookie :</Form.Label>
                    <Form.Control placeholder='xs, igSessionid, _pinterest_sess, sessionid tt_chain_token' />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group as={Col} onChange={(e) => setTel(e.target.value)}>
                    <Form.Label>เบอร์โทรศัพท์ :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setGroup(e.target.value)}>
                    <Form.Label>Group :</Form.Label>
                    <Form.Control as='select'>
                      {groups.map((group) => (
                        <option value={group.key}>{group.value}</option>
                      ))}
                    </Form.Control>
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
