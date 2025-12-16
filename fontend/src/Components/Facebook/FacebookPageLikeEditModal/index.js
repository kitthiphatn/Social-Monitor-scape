import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import FacebookPageLikeService from '@services/facebookPageLikeService'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons'
const facebookPageLikeService = new FacebookPageLikeService()

export default function FacebookPageLikeEditModal({
  token,
  showEditPageLikeModal,
  setShowEditPageLikeModal,
  getFacebookPageLike,
  pageLikeChange,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  groups.shift()

  const [name, setName] = useState()
  const [detail, setDetail] = useState()
  const [isOwner, setIsOwner] = useState(true)
  const [link, setLink] = useState()
  const [likes, setLikes] = useState()
  const [follower, setFollower] = useState()
  const [type, setType] = useState()
  const [platform, setPlatform] = useState()
  const [owner, setOwner] = useState()

  const handleClose = () => {
    setShowEditPageLikeModal(false)
  }
  const CurrencyFormat = (text) => {
    if (text) {
      return text.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }
  }
  const DateFormat = (date) => {
    if (date) {
      const d = new Date(date)
      return d.toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
      })
    }
  }
  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookPageLikeService.editFacebookPageLikeData(
      token,
      pageLikeChange._id,
      {
        name,
        likes,
        follower,
        detail,
        isOwner,
        type,
        platform,
        owner,
      },
    )
    if (res?.type !== 'error') {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      getFacebookPageLike()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showEditPageLikeModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>แก้ใข Page Facebook Like</Modal.Title>
              <a
                className='link-to-page'
                href={pageLikeChange?.link}
                target='_blink'>
                <span>
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </span>
              </a>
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
                    <Form.Control defaultValue={pageLikeChange?.name} />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFollower(e.target.value)}>
                    <Form.Label>Followers :</Form.Label>
                    <Form.Control
                      type='number'
                      defaultValue={pageLikeChange?.follower}
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setLikes(e.target.value)}>
                    <Form.Label>Likes :</Form.Label>
                    <Form.Control
                      type='number'
                      defaultValue={pageLikeChange?.likes}
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setType(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={pageLikeChange?.type}>
                      <option value='DCM'>DCM</option>
                      <option value='IRC'>IRC</option>
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setIsOwner(e.target.checked)
                    }}>
                    <Form.Label>จัดตั้ง :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={pageLikeChange?.isOwner}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>

                <Col
                  md={5}
                  onChange={(e) => {
                    setIsOwner(e.target.checked)
                  }}>
                  <Form.Group as={Col}>
                    <Form.Label>link :</Form.Label>
                    <Form.Control
                      // readOnly={true}
                      defaultValue={pageLikeChange?.link}
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group as={Col}>
                    <Form.Label>บัญชีติดตาม :</Form.Label>
                    <Form.Control as='select'>
                      {pageLikeChange?.accountNames &&
                        pageLikeChange?.accountNames.map((account) => (
                          <option>{account}</option>
                        ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setOwner(e.target.value)
                    }}>
                    <Form.Label>ทีมรับผิดชอบ :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={pageLikeChange?.owner}>
                      <option value={'สายฟ้า'}>สายฟ้า</option>
                      <option value={'สามัคคี'}>สามัคคี</option>
                      <option value={'สีมา'}>สีมา</option>
                      <option value={'ไซเบอร์'}>ไซเบอร์</option>
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDetail(e.target.value)}>
                    <Form.Label>รายละเอียด :</Form.Label>
                    <Form.Control
                      defaultValue={pageLikeChange?.detail}
                      as='textarea'
                      placeholder='รายละเอียด'
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPlatform(e.target.value)}>
                    <Form.Label>แพลตฟอร์ม :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={pageLikeChange?.platform}>
                      <option value={'Facebook'}>Facebook</option>
                      <option value={'TikTok'}>TikTok</option>
                      <option value={'X'}>X</option>
                      <option value={'Youtube'}>Youtube</option>
                      <option value={'IG'}>IG</option>
                      <option value={'Pinterest'}>Pinterest</option>
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group as={Col}>
                    <Form.Label>ยอดติดตาม :</Form.Label>
                    <Form.Control as='select'>
                      {pageLikeChange?.followerLogs &&
                        pageLikeChange?.followerLogs.reverse().map((log) => (
                          <option>
                            {DateFormat(log.date)}|{CurrencyFormat(log.sum)}
                          </option>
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
