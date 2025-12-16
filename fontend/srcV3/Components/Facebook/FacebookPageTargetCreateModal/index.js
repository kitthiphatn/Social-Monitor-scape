import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import FacebookPageTargetService from '@services/facebookPageTargetService'

const facebookPageTargetService = new FacebookPageTargetService()

export default function FacebookPageTargetCreateModal({
  token,
  showAddPageModal,
  setShowAddPageModal,
  getFacebookPage,
  accounts,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  const { types, gens } = UseContent()
  groups.shift()

  const [shortName, setShortName] = useState()
  const [name, setName] = useState()
  const [type, setType] = useState('cloneAc')
  const [targetGen, setTargetGen] = useState('ALL')
  const [link, setLink] = useState()
  const [detail, setDetail] = useState()
  const [accountCloneFacebookId, setAccountCloneFacebookId] = useState()
  const [active, setActive] = useState(true)

  const handleClose = () => {
    setShowAddPageModal(false)
  }
  const classifyPlatform = (url) => {
    const platformMap = {
      'instagram.com': 'IG',
      'facebook.com': 'Facebook',
      'tiktok.com': 'TikTok',
      'twitter.com': 'X',
      'youtube.com': 'Youtube',
      'linkedin.com': 'linkedin',
      'pinterest.com': 'Pinterest',
      'reddit.com': 'reddit',
    }

    try {
      const hostname = new URL(url).hostname.replace('www.', '')
      return platformMap[hostname] || 'Facebook'
    } catch (error) {
      return 'invalid url'
    }
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const platform = classifyPlatform(link)
    const res = await facebookPageTargetService.createFacebookPage(token, {
      shortName,
      type,
      name,
      targetGen,
      link,
      platform,
      detail,
      accountCloneFacebookId,
      active,
      countDowload: 20,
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
              <Modal.Title>เพิ่ม Page Facebook Target</Modal.Title>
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
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setShortName(e.target.value)}>
                    <Form.Label>Short Name :</Form.Label>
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

                <Col md={7}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setLink(e.target.value)}>
                    <Form.Label>link :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setTargetGen(e.target.value)}>
                    <Form.Label>Gen :</Form.Label>
                    <Form.Control as='select' defaultValue='ALL'>
                      {gens.map((g) => (
                        <option value={g.key}>{g.text}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setAccountCloneFacebookId(e.target.value)}>
                    <Form.Label>บัญชีติดตาม :</Form.Label>
                    <Form.Control as='select' required>
                      <option>-</option>
                      {accounts &&
                        accounts.map((account) => (
                          <option value={account.facebookId}>
                            {account.platform + '|' + account.fullName}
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
