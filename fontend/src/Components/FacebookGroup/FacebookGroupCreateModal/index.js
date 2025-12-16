import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import UseTier from '@utils/Tier'
import FacebookGroupService from '@services/facebookGroupService'

const facebookGroupService = new FacebookGroupService()

export default function FacebookGroupCreateModal({
  token,
  showAddGroupModal,
  setShowAddGroupModal,
  listGroup,
}) {
  const { tier } = UseTier()
  const { types } = UseContent()
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  groups.shift()

  const [name, setName] = useState()
  const [shortName, setShortName] = useState()
  const [tierP, setTier] = useState('Medium')
  const [active, setActive] = useState(true)
  const [isGlobal, setIsGlobal] = useState(false)
  const [type, setType] = useState('thrrma')
  const [link, setLink] = useState()
  const [detail, setDetail] = useState()

  const handleClose = () => {
    setShowAddGroupModal(false)
    setName()
    setShortName()
    setTier('Medium')
    setActive(true)
    setIsGlobal(false)
    setType('thrrma')
    setLink()
    setDetail()
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookGroupService.createFacebookGroup(token, {
      name,
      shortName,
      tier: tierP,
      active,
      isGlobal,
      type,
      link,
      detail,
    })
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      listGroup()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddGroupModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่มบัญชี Facebook Group</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setName(e.target.value)
                    }}>
                    <Form.Label>ชื่อ :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setShortName(e.target.value)}>
                    <Form.Label>Short Name :</Form.Label>
                    <Form.Control required />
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
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setIsGlobal(e.target.checked)
                    }}>
                    <Form.Label>ต่างประเทศ :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={isGlobal}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setTier(e.target.value)}>
                    <Form.Label> คุณภาพ :</Form.Label>
                    <Form.Control as='select' defaultValue={tierP}>
                      {tier.map((t) => (
                        <option value={t.key}>{t.value}</option>
                      ))}
                    </Form.Control>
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
              </Row>
              <Row>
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
