import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGender from '@utils/Gender'
import UseGroup from '@utils/Group'
import Platform from '@utils/Platform'
import UseToast from '@utils/Toast'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpRightFromSquare,
  faLink,
  faThumbsUp,
  faUsersViewfinder,
} from '@fortawesome/free-solid-svg-icons'
import FacebookService from '@services/facebookService'

const facebookService = new FacebookService()

export default function FacebookAccountCreateModal({
  token,
  account,
  showAccountEditModal,
  setShowAccountEditModal,
  getAccount,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { genders } = UseGender()
  const { groups } = UseGroup()
  const { platforms } = Platform()
  groups.shift()

  const [platform, setPlatform] = useState()
  const [userName, setUserName] = useState()
  const [password, setPassword] = useState()
  const [fullName, setFullName] = useState()
  const [facebookId, setFacebookId] = useState()
  const [iUser, setIUser] = useState()
  const [facebookXs, setFacebookXs] = useState()
  const [facebookGroups, setFacebookGroups] = useState()
  const [gender, setGender] = useState()
  const [age, setAge] = useState()
  const [tel, setTel] = useState()
  const [recovery, setRecovery] = useState()
  const [group, setGroup] = useState()
  const [status, setStatus] = useState()
  const [isAutoLike, setIsAutoLike] = useState()
  const [referent, setReferent] = useState()
  const [referent2, setReferent2] = useState()
  const [detail, setDetail] = useState()
  const [loaded, setLoaded] = useState(false)
  const [disPlayId, setDisPlayId] = useState('c_user')
  const [disPlayCookie, setDisPlayCookie] = useState('xs')

  useEffect(() => {
    if (account?._id) getAccountById(account?._id)
  }, [account])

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
    setShowAccountEditModal(false)
    setLoaded(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.editAccount(token, account?._id, {
      platform,
      userName,
      password,
      fullName,
      facebookId,
      iUser,
      facebookXs,
      gender,
      age,
      tel,
      recovery,
      group,
      status,
      isAutoLike,
      referent,
      referent2,
      facebookGroups,
      detail,
    })
    if (res?.type !== 'error') {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      getAccount()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  const handleDelete = async () => {
    const res = await facebookService.deleteAccount(token, account._id)
    if (res?.type !== 'error') {
      successNotify('ลบข้อมูลสำเร็จ')
      getAccount()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  const getAccountById = async (id) => {
    const acc = await facebookService.getAccountById(token, id)
    console.log('acc :>> ', acc)
    setPlatform(acc.platform)
    setUserName(acc.userName)
    setPassword(acc.password)
    setFullName(acc.fullName)
    setFacebookId(acc.facebookId)
    setIUser(acc.iUser)
    setFacebookXs(acc.facebookXs)
    setFacebookGroups(acc.facebookGroups)
    setGender(acc.gender)
    setAge(acc.age)
    setTel(acc.tel)
    setRecovery(acc.recovery)
    setGroup(acc.group)
    setStatus(acc.status)
    setIsAutoLike(acc.isAutoLike)
    setReferent(acc.referent)
    setReferent2(acc.referent2)
    setDetail(acc.detail)
    setLoaded(true)
  }
  const handleOpenBrowser = async () => {
    await facebookService.openBrowserById(token, account._id)
  }
  const handleScorePlayById = async () => {
    await facebookService.scorePlayById(token, account._id)
  }
  const handleGetXsCookieById = async () => {
    await facebookService.getXsCookieById(token, account._id).then(() => {
      getAccount()
    })
  }
  const handleScraperGroupById = async () => {
    const res = await facebookService
      .scraperGroupById(token, account._id)
      .then(() => {
        getAccount()
      })
    if (res?.type !== 'error') {
      successNotify('อัพเดทข้อมูลสำเร็จ')
      getAccount()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAccountEditModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>แก้ใขบัญชี</Modal.Title>
              <Button
                className='open-browser'
                variant='link'
                onClick={handleOpenBrowser}>
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </Button>
              <Button
                className='open-browser-like'
                variant='link'
                onClick={handleScorePlayById}>
                <FontAwesomeIcon icon={faThumbsUp} />
              </Button>
            </Modal.Header>
            {loaded && (
              <Modal.Body>
                <Row>
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setPlatform(e.target.value)}>
                      <Form.Label>Platform :</Form.Label>
                      <Form.Control
                        as='select'
                        defaultValue={account?.platform}>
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
                        defaultChecked={account?.status === 'true'}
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
                      <Form.Control defaultValue={account?.fullName} />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setUserName(e.target.value)}>
                      <Form.Label>ชื่อผู้ใช้งาน :</Form.Label>
                      <Form.Control defaultValue={account?.userName} required />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setPassword(e.target.value)}>
                      <Form.Label>รหัสผ่าน :</Form.Label>
                      <Form.Control defaultValue={account?.password} required />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  {/* <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => {
                        setIsAutoLike(e.target.checked)
                      }}>
                      <Form.Label>ออโต้ Like :</Form.Label>
                      <Form.Check
                        type='switch'
                        defaultChecked={account?.isAutoLike}
                        id='custom-switch'
                      />
                    </Form.Group>
                  </Col> */}
                  <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setGender(e.target.value)}>
                      <Form.Label>เพศ :</Form.Label>
                      <Form.Control as='select' defaultValue={account?.gender}>
                        {genders.map((gender) => (
                          <option value={gender.key}>{gender.value}</option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setAge(e.target.value)}>
                      <Form.Label>อายุ :</Form.Label>
                      <Form.Control defaultValue={account?.age} />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setFacebookId(e.target.value)}>
                      <Form.Label>Cookie({disPlayId}) :</Form.Label>
                      <Form.Control defaultValue={account?.facebookId} />
                    </Form.Group>
                  </Col>
                  {platform == 'Facebook' && (
                    <Col md={4}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => setIUser(e.target.value)}>
                        <Form.Label>Cookie(i_user) :</Form.Label>
                        <Form.Control defaultValue={account?.iUser} />
                      </Form.Group>
                    </Col>
                  )}
                </Row>
                <Row>
                  <Col md={5}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setFacebookXs(e.target.value)}>
                      <Form.Label>
                        Cookie({disPlayCookie}) :
                        <FontAwesomeIcon
                          className='get-xs-btn'
                          onClick={handleGetXsCookieById}
                          size='md'
                          icon={faLink}
                        />
                      </Form.Label>
                      <Form.Control
                        defaultValue={account?.facebookXs}
                        placeholder='xs, igSessionid, _pinterest_sess, sessionid tt_chain_token'
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setTel(e.target.value)}>
                      <Form.Label>เบอร์โทรศัพท์ :</Form.Label>
                      <Form.Control defaultValue={account?.tel} />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setGroup(e.target.value)}>
                      <Form.Label>Group :</Form.Label>
                      <Form.Control as='select' defaultValue={account?.group}>
                        {groups.map((group) => (
                          <option value={group.key}>{group.value}</option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={7}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setFacebookGroups(e.target.value)}>
                      <Form.Label>
                        Groups :{' '}
                        {account?.facebookGroups != ''
                          ? account?.facebookGroups?.toString().split(',')
                              ?.length
                          : '0'}
                        <FontAwesomeIcon
                          className='get-xs-btn'
                          onClick={handleScraperGroupById}
                          size='md'
                          icon={faUsersViewfinder}
                        />
                      </Form.Label>
                      <Form.Control
                        placeholder='xxxx,yyyyy,zzzzz'
                        defaultValue={account?.facebookGroups}
                        as='textarea'
                        rows={3}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={5}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setReferent(e.target.value)}>
                      <Form.Label>Ref Link :</Form.Label>
                      <Form.Control defaultValue={account?.referent} />
                    </Form.Group>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setReferent2(e.target.value)}>
                      <Form.Control defaultValue={account?.referent2} />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setGroup(e.target.value)}>
                      <Form.Label>Pages :</Form.Label>
                      <Form.Control as='select' defaultValue={account?.group}>
                        {account?.facebookPages?.map((page) => (
                          <option>{page}</option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setRecovery(e.target.value)}>
                      <Form.Label>
                        อีเมลหรือหมายเลขโทรศัพท์มือถือกู้คืน :
                      </Form.Label>
                      <Form.Control defaultValue={account?.recovery} />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setDetail(e.target.value)}>
                      <Form.Label>รายละเอียด :</Form.Label>
                      <Form.Control
                        defaultValue={account?.detail}
                        as='textarea'
                        rows={5}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Modal.Body>
            )}
            <Modal.Footer>
              {/* <Button variant='outline-danger' onClick={handleDelete}>
                ลบ
              </Button> */}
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
