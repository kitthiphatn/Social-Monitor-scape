import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGender from '@utils/Gender'
import UseGroup from '@utils/Group'
import Platform from '@utils/Platform'
import UseToast from '@utils/Toast'
import FacebookService from '@services/facebookService'

const facebookService = new FacebookService()

export default function FacebookAccountCreateModal({
  token,
  showAddAccountModal,
  setShowAddAccountModal,
  getAccount,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { genders } = UseGender()
  const { groups } = UseGroup()
  const { platforms } = Platform()
  groups.shift()

  const [platform, setPlatform] = useState('Facebook')
  const [userName, setUserName] = useState()
  const [password, setPassword] = useState()
  const [fullName, setFullName] = useState()
  const [facebookId, setFacebookId] = useState()
  const [iUser, setIUser] = useState()
  const [facebookXs, setFacebookXs] = useState()
  const [gender, setGender] = useState('M')
  const [age, setAge] = useState()
  const [tel, setTel] = useState()
  const [group, setGroup] = useState('WA')
  const [status, setStatus] = useState(true)
  const [referent, setReferent] = useState()
  const [disPlayId, setDisPlayId] = useState('c_user')
  const [disPlayCookie, setDisPlayCookie] = useState('xs')

  useEffect(() => {
    switch (platform) {
      case 'Facebook':
        setDisPlayId('c_user')
        setDisPlayCookie('xs')
        break
      case 'TikTok':
        setDisPlayId('sessionid')
        setDisPlayCookie('tt_chain_token')
        break
      case 'IG':
        setDisPlayId('ds_user_id')
        setDisPlayCookie('sessionid')
        break
      case 'Pinterest':
        setDisPlayId('APISID')
        setDisPlayCookie('_pinterest_sess')
        break
      default:
        setDisPlayId('')
        setDisPlayCookie('')
        break
    }
  }, [platform])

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
      iUser,
      facebookXs,
      gender,
      age,
      tel,
      group,
      status,
      referent,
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
              <Modal.Title>เพิ่มบัญชี</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPlatform(e.target.value)}>
                    <Form.Label>Platform :</Form.Label>
                    <Form.Control as='select' defaultValue={platform}>
                      {platforms.map((platform) => (
                        <option value={platform.key}>{platform.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>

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
              </Row>
              <Row>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setFullName(e.target.value)
                    }}>
                    <Form.Label>ชื่อ :</Form.Label>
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
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFacebookId(e.target.value)}>
                    <Form.Label>Cookie({disPlayId}) :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                {platform == 'Facebook' && (
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setIUser(e.target.value)}>
                      <Form.Label>Cookie(i_user) :</Form.Label>
                      <Form.Control />
                    </Form.Group>
                  </Col>
                )}
              </Row>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFacebookXs(e.target.value)}>
                    Cookie({disPlayCookie}) :
                    <Form.Control />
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
                    <Form.Control as='select' defaultValue={group}>
                      {groups.map((group) => (
                        <option value={group.key}>{group.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setReferent(e.target.value)}>
                    <Form.Label>Ref Link :</Form.Label>
                    <Form.Control />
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
