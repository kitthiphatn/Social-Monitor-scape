import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import {
  faMagnifyingGlass,
  faLink,
  faDownload,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import FacebookPageTargetService from '@services/facebookPageTargetService'
import CloneContentService from '@services/cloneContentService'

const facebookPageTargetService = new FacebookPageTargetService()
const cloneContentService = new CloneContentService()

function isSuccessResponse(res) {
  return (
    res?.status === 200 ||
    res?.status === 201 ||
    res?.statusCode === 200 ||
    res?.statusCode === 201
  )
}
export default function FacebookPageTargetEditModal({
  token,
  showEditPageModal,
  setShowEditPageModal,
  getFacebookPage,
  getContent,
  accounts,
  pageChange,
}) {
  console.log('pageChange :>> ', pageChange)
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  const { types, gens } = UseContent()
  groups.shift()

  const [shortName, setShortName] = useState()
  const [name, setName] = useState()
  const [type, setType] = useState()
  const [targetGen, setTargetGen] = useState()
  const [link, setLink] = useState()
  const [detail, setDetail] = useState()
  const [accountCloneFacebookId, setAccountCloneFacebookId] = useState()
  const [active, setActive] = useState(true)
  const [isGlobal, setIsGlobal] = useState(true)
  const [isProfile, setIsProfile] = useState(true)
  const [tier, setTier] = useState('Low')
  const [platform, setPlatform] = useState()
  const [countDowload, setCountDowload] = useState()

  useEffect(() => {
    return () => {
      // if (!accountCloneFacebookId) setAccountCloneFacebookId(accounts[0]?._id)
    }
  }, [])

  useEffect(() => {
    return () => {
      // if (!accountCloneFacebookId) setAccountCloneFacebookId(accounts[0]?._id)
    }
  }, [name])

  const handleClose = () => {
    setName()
    setShortName()
    setType()
    setTargetGen()
    setLink()
    setDetail()
    setActive()
    setAccountCloneFacebookId()
    setIsGlobal(true)
    setIsProfile(true)
    setShowEditPageModal(false)
    setIsGlobal()
    setIsProfile()
    setTier()
    setPlatform()
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    let body = { _id: pageChange._id }
    if (shortName) body.shortName = shortName
    if (type) body.type = type
    if (name) body.name = name
    if (name) body.pageName = name
    if (link) body.link = link
    if (targetGen) body.targetGen = targetGen
    if (detail) body.detail = detail
    if (countDowload) body.countDowload = countDowload
    if (accountCloneFacebookId)
      body.accountCloneFacebookId = accountCloneFacebookId
    body.active = active
    body.isGlobal = isGlobal
    body.isProfile = isProfile
    if (tier) body.tier = tier
    const res = await facebookPageTargetService.editFacebookPage(token, body)
    if (res?.type !== 'error') {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      getFacebookPage()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleOnScrapeLink = async () => {
    const res = await cloneContentService.ScrapeLinkByPageShortName(
      token,
      pageChange.shortName,
      pageChange.countDowload,
    )
    if (isSuccessResponse(res)) {
      successNotify('สำเร็จ')
      getContent()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleOnDowloadContent = async () => {
    const res = await cloneContentService.DowloadContentShortName(
      token,
      pageChange.shortName,
      pageChange.countDowload,
    )
    if (isSuccessResponse(res)) {
      successNotify('สำเร็จ')
      getContent()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleDelete = async () => {
    const res = await facebookPageTargetService.delete(
      token,
      pageChange.shortName,
    )
    if (res?.type !== 'error') {
      successNotify('ลบข้อมูลสำเร็จ')
      getContent()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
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
              <Modal.Title>แก้ใข Clone Target</Modal.Title>
              <Button
                className='scrape-link'
                variant='link'
                onClick={handleOnScrapeLink}>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </Button>
              <Button
                className='dowload-btn'
                variant='link'
                onClick={handleOnDowloadContent}>
                <FontAwesomeIcon icon={faDownload} />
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

                <Col md={7}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setLink(e.target.value)}>
                    <Form.Label>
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
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setIsGlobal(e.target.checked)
                    }}>
                    <Form.Label>ต่างประเทศ :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={pageChange?.isGlobal}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setIsProfile(e.target.checked)
                    }}>
                    <Form.Label>โปรไฟล์ :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={pageChange?.isProfile}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setTier(e.target.value)}>
                    <Form.Label>คุณภาพ :</Form.Label>
                    <Form.Control as='select' defaultValue={pageChange?.tier}>
                      <option value='Height'>สูง</option>
                      <option value='Medium'>กลาง</option>
                      <option value='Low'>ต่ำ</option>
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setAccountCloneFacebookId(e.target.value)}>
                    <Form.Label>บัญชีติดตาม :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={pageChange?.accountCloneFacebookId}>
                      <option>-</option>
                      {accounts &&
                        accounts
                          .filter((acc) => acc.platform == pageChange?.platform)
                          .map((account) => (
                            <option value={account.facebookId}>
                              {account.platform + '|' + account.fullName}
                            </option>
                          ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={8}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDetail(e.target.value)}>
                    <Form.Label>รายละเอียด :</Form.Label>
                    <Form.Control
                      defaultValue={pageChange?.detail}
                      as='textarea'
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setCountDowload(e.target.value)}>
                    <Form.Label>Amount :</Form.Label>
                    <Form.Control
                      defaultValue={pageChange?.countDowload}
                      type='number'
                      max={500}
                      min={1}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant='outline-danger' onClick={handleDelete}>
                ลบ
              </Button>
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
