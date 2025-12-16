import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import FacebookPageService from '@services/facebookPageService'

const facebookPageService = new FacebookPageService()

export default function FacebookPageCreateModal({
  token,
  showAddPageModal,
  setShowAddPageModal,
  getFacebookPage,
  accounts,
}) {
  const { types } = UseContent()
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  groups.shift()

  const [shortName, setShortName] = useState()
  const [name, setName] = useState()
  const [type, setType] = useState('thrrma')
  const [link, setLink] = useState()
  const [detail, setDetail] = useState()
  const [accountShareId, setAccountShareId] = useState()
  const [accountOwnerId, setAccountOwnerId] = useState()
  const [active, setActive] = useState(true)

  useEffect(() => {
    return () => {
      if (!accountShareId) setAccountShareId(accounts[0]?._id)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (!accountShareId) setAccountShareId(accounts[0]?._id)
    }
  }, [name])

  const handleClose = () => {
    setShowAddPageModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookPageService.createFacebookPage(token, {
      shortName,
      type,
      name,
      pageName: name,
      link,
      detail,
      accountOwnerId,
      accountShareId,
      active,
    })
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      getFacebookPage()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddPageModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่ม Page Facebook</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setName(e.target.value)
                    }}>
                    <Form.Label>ชื่อเพจ :</Form.Label>
                    <Form.Control />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setShortName(e.target.value)}>
                    <Form.Label>Short Name(i_user) :</Form.Label>
                    <Form.Control required placeholder='xxxxxxxxxx' />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setType(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control as='select' defaultValue={type}>
                      {types.map((type) => (
                        <option value={type.key}>{type.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setActive(e.target.checked)
                    }}>
                    <Form.Label>เปิดใช้งาน :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={active}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>

                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setLink(e.target.value)}>
                    <Form.Label>link :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setAccountOwnerId(e.target.value)}>
                    <Form.Label>บัญชีเจ้าของ :</Form.Label>
                    <Form.Control as='select'>
                      {accounts &&
                        accounts.map((account) => (
                          <option value={account._id}>
                            {account.fullName}
                          </option>
                        ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setAccountShareId(e.target.value)}>
                    <Form.Label>บัญชีขยายผล :</Form.Label>
                    <Form.Control as='select'>
                      {accounts &&
                        accounts.map((account) => (
                          <option value={account._id}>
                            {account.fullName}
                          </option>
                        ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={7}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDetail(e.target.value)}>
                    <Form.Label>รายละเอียด :</Form.Label>
                    <Form.Control as='textarea' placeholder='รายละเอียด' />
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
