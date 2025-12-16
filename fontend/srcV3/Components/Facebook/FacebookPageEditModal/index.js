import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import {
  faArrowUpRightFromSquare,
  faLink,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import FacebookPageService from '@services/facebookPageService'

const facebookPageService = new FacebookPageService()

export default function FacebookPageEditModal({
  token,
  showEditPageModal,
  setShowEditPageModal,
  getFacebookPage,
  accounts,
  pageChange,
}) {
  const { types, gens } = UseContent()
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  groups.shift()

  const [shortName, setShortName] = useState(pageChange?.shortName)
  const [name, setName] = useState(pageChange?.name)
  const [type, setType] = useState(pageChange?.type)
  const [link, setLink] = useState(pageChange?.link)
  const [detail, setDetail] = useState(pageChange?.detail)
  const [accountShareId, setAccountShareId] = useState(
    pageChange?.accountShareId,
  )
  const [accountOwnerId, setAccountOwnerId] = useState(
    pageChange?.accountOwnerId,
  )
  const [active, setActive] = useState(pageChange?.active)
  const [autoShare, setAutoShare] = useState(pageChange?.autoShare)
  const [facebookGroups, setFacebookGroups] = useState(
    pageChange?.facebookGroups,
  )
  console.log('pageChange :>> ', pageChange)
  useEffect(() => {
    return () => {
      // if (!accountShareId) setAccountShareId(accounts[0]?._id)
    }
  }, [])

  useEffect(() => {
    return () => {
      // if (!accountShareId) setAccountShareId(accounts[0]?._id)
    }
  }, [name])

  const handleClose = () => {
    setName()
    setType()
    setShowEditPageModal(false)
    setLink()
    setDetail()
    setAccountShareId()
    setAccountOwnerId()
    setActive()
    setFacebookGroups()
    setAutoShare()
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookPageService.editFacebookPage(token, {
      _id: pageChange._id,
      shortName,
      type,
      name,
      pageName: name,
      link,
      detail,
      accountOwnerId,
      accountShareId,
      active,
      autoShare,
      facebookGroups,
    })
    if (res?.type !== 'error') {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      getFacebookPage()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleReplyComment = async () => {
    await facebookPageService.replyComment(token, pageChange._id)
  }
  const handleOnOpenBusiness = async () => {
    await facebookPageService.openBusiness(token, pageChange._id)
  }
  return (
    <>
      <Modal
        show={showEditPageModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>แก้ใข Page Facebook</Modal.Title>
              <Button
                className='open-browser'
                variant='link'
                onClick={handleOnOpenBusiness}>
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </Button>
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
                    <Form.Control defaultValue={pageChange?.name} />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setShortName(e.target.value)}>
                    <Form.Label>Short Name(i_user) :</Form.Label>
                    <Form.Control
                      defaultValue={pageChange?.shortName}
                      required
                      placeholder='xxxxxxxxxx'
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setType(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control as='select' defaultValue={pageChange?.type}>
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
                      defaultChecked={pageChange?.active}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setAutoShare(e.target.checked)
                    }}>
                    <Form.Label>ออโต้ STP :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={pageChange?.autoShare}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setLink(e.target.value)}>
                    <Form.Label>
                      {' '}
                      link :{' '}
                      <a
                        className='preview-btn'
                        href={pageChange?.link}
                        target='_blank'>
                        <FontAwesomeIcon icon={faLink} />
                      </a>
                    </Form.Label>
                    <Form.Control required defaultValue={pageChange?.link} />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setAccountOwnerId(e.target.value)}>
                    <Form.Label>บัญชีเจ้าของ :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={pageChange?.accountOwnerId}>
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
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setFacebookGroups(e.target.value)}>
                    <Form.Label>
                      Groups :{' '}
                      {pageChange?.facebookGroups != ''
                        ? pageChange?.facebookGroups?.toString().split(',')
                            ?.length
                        : ''}
                    </Form.Label>
                    <Form.Control
                      defaultValue={pageChange?.facebookGroups}
                      as='textarea'
                      rows={2}
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDetail(e.target.value)}>
                    <Form.Label>รายละเอียด :</Form.Label>
                    <Form.Control
                      defaultValue={pageChange?.detail}
                      as='textarea'
                      placeholder='รายละเอียด'
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setAccountShareId(e.target.value)}>
                    <Form.Label>บัญชีขยายผล :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={pageChange?.accountShareId}>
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
