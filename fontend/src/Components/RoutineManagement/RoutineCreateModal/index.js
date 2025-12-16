import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import UseRoutine from '@utils/Routine'
import UseGroup from '@utils/Group'
import RoutineService from '@services/routineService'
import MassageListService from '@services/massageListService'

const routineService = new RoutineService()
const massageListService = new MassageListService()

export default function RoutineCreateModal({
  token,
  showAddRoutineModal,
  setShowAddRoutinModal,
  listRoutine,
}) {
  const { groups } = UseGroup()
  const { types } = UseContent()
  const { errorNotify, successNotify } = UseToast()
  const { routineType } = UseRoutine()
  groups.shift()

  const [group, setGroup] = useState('W')
  const [massageList, setMassageList] = useState()
  const [name, setName] = useState()
  const [isLikeActive, setIsLikeActive] = useState(true)
  const [likeLink, setLikeLink] = useState()
  const [likeAmount, setLikeAmount] = useState(10)
  const [isShareActive, setIsShareActive] = useState(false)
  const [shareLink, setShareLink] = useState()
  const [shareMassageId, setShareMassageId] = useState()
  const [isRequestFriendActive, setRequestFriendActive] = useState(false)
  const [requestFriendLink, setRequestFriendLink] = useState()
  const [requestFriendAmount, setRequestFriendAmount] = useState(5)
  const [isCommentActive, setIsCommentActive] = useState(false)
  const [commentLink, setCommentLink] = useState()
  const [massageId, setMassageId] = useState()

  const getMassageList = async () => {
    const res = await massageListService.listMassage(token)
    console.log('res :>> ', res)
    if (res?.type !== 'error') {
      setMassageList(res.filter((r) => r.massageType === 'comment'))
      setMassageId(res?.filter((r) => r.massageType === 'comment')[0]?._id)
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  useEffect(() => {
    if (token) getMassageList()
  }, [token])
  const handleClose = () => {
    setShowAddRoutinModal(false)
    setName()
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const dataReq = { name, group }
    if (isLikeActive) {
      dataReq.isLikeActive = isLikeActive
      dataReq.likeLink = likeLink
      dataReq.likeAmount = likeAmount
    }
    if (isShareActive) {
      dataReq.isShareActive = isShareActive
      dataReq.shareMassageId = shareMassageId
      dataReq.shareLink = shareLink
    }
    if (isRequestFriendActive) {
      dataReq.isRequestFriendActive = isRequestFriendActive
      dataReq.requestFriendAmount = requestFriendAmount
      dataReq.requestFriendLink = requestFriendLink
    }
    if (isCommentActive) {
      dataReq.isCommentActive = isCommentActive
      dataReq.massageId = massageId
      dataReq.commentLink = commentLink
    }

    const res = await routineService.createRoutine(token, dataReq)
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      listRoutine()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddRoutineModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่มงานประจำ</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={7}>
                  <Row>
                    <Col md={12}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => {
                          setName(e.target.value)
                        }}>
                        <Form.Label>หัวข้อ :</Form.Label>
                        <Form.Control required />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={12}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => setGroup(e.target.value)}>
                        <Form.Label>Group :</Form.Label>
                        <Form.Control as='select' defaultValue='W'>
                          {groups.map((group) => (
                            <option value={group.key}>{group.value}</option>
                          ))}
                        </Form.Control>
                      </Form.Group>
                    </Col>
                  </Row>
                </Col>
                <Col md={5}>
                  <Row>
                    <Col md={4}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => {
                          setIsLikeActive(e.target.checked)
                        }}>
                        <Form.Label>&nbsp;</Form.Label>
                        <Form.Check defaultChecked={isLikeActive} />
                        <span>ไลค์</span>
                      </Form.Group>
                      <Form.Group
                        as={Col}
                        onChange={(e) => {
                          setRequestFriendActive(e.target.checked)
                        }}>
                        <Form.Check defaultChecked={isRequestFriendActive} />
                        <span>เพิ่มเพื่อน</span>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => {
                          setIsShareActive(e.target.checked)
                        }}>
                        <Form.Label>&nbsp;</Form.Label>
                        <Form.Check defaultChecked={isShareActive} />
                        <span>แชร์</span>
                      </Form.Group>

                      <Form.Group
                        as={Col}
                        onChange={(e) => {
                          setIsCommentActive(e.target.checked)
                        }}>
                        <Form.Check defaultChecked={isCommentActive} />
                        <span>ความคิดเห็น</span>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row></Row>
                </Col>
              </Row>
              <hr />
              {isLikeActive && (
                <Row>
                  <Col md={3}>
                    <Row>
                      <Col md={12}>
                        <Form.Group as={Col}>
                          <Form.Label>&nbsp;</Form.Label>
                          <Form.Control as='select' value='like' disabled>
                            {routineType.map((type) => (
                              <option value={type.key}>{type.value}</option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) => setLikeAmount(e.target.value)}>
                          <Form.Label>Amount :</Form.Label>
                          <Form.Control
                            defaultValue={likeAmount}
                            type='number'
                            max={40}
                            min={1}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={9}>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) => setLikeLink(e.target.value)}>
                          <Form.Label>
                            Link :{' '}
                            {likeLink != ''
                              ? likeLink?.toString().split(',')?.length
                              : ''}
                          </Form.Label>
                          <Form.Control as='textarea' rows={5} />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              )}
              {isShareActive && (
                <Row>
                  <Col md={3}>
                    <Row>
                      <Col md={12}>
                        <Form.Group as={Col}>
                          <Form.Label>&nbsp;</Form.Label>
                          <Form.Control as='select' value='share' disabled>
                            {routineType.map((type) => (
                              <option value={type.key}>{type.value}</option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) => setShareMassageId(e.target.value)}>
                          <Form.Label>ชุดข้อความ :</Form.Label>
                          <Form.Control
                            as='select'
                            defaultValue={shareMassageId}>
                            {massageList?.map((massage) => (
                              <option value={massage._id}>
                                {massage.name}
                              </option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={9}>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) => setShareLink(e.target.value)}>
                          <Form.Label>
                            Link :{' '}
                            {shareLink != ''
                              ? shareLink?.toString().split(',')?.length
                              : ''}
                          </Form.Label>
                          <Form.Control as='textarea' rows={5} />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              )}
              {isRequestFriendActive && (
                <Row>
                  <Col md={3}>
                    <Row>
                      <Col md={12}>
                        <Form.Group as={Col}>
                          <Form.Label>&nbsp;</Form.Label>
                          <Form.Control
                            as='select'
                            value='requestFriend'
                            disabled>
                            {routineType.map((type) => (
                              <option value={type.key}>{type.value}</option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) =>
                            setRequestFriendAmount(e.target.value)
                          }>
                          <Form.Label>Amount :</Form.Label>
                          <Form.Control
                            defaultValue={requestFriendAmount}
                            type='number'
                            max={10}
                            min={1}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={9}>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) =>
                            setRequestFriendLink(e.target.value)
                          }>
                          <Form.Label>
                            Link :{' '}
                            {requestFriendLink != ''
                              ? requestFriendLink?.toString().split(',')?.length
                              : ''}
                          </Form.Label>
                          <Form.Control as='textarea' rows={5} />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              )}
              {isCommentActive && (
                <Row>
                  <Col md={3}>
                    <Row>
                      <Col md={12}>
                        <Form.Group as={Col}>
                          <Form.Label>&nbsp;</Form.Label>
                          <Form.Control as='select' value='comment' disabled>
                            {routineType.map((type) => (
                              <option value={type.key}>{type.value}</option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) => setMassageId(e.target.value)}>
                          <Form.Label>ชุดข้อความ :</Form.Label>
                          <Form.Control as='select' defaultValue={massageId}>
                            {massageList?.map((massage) => (
                              <option value={massage._id}>
                                {massage.name}
                              </option>
                            ))}
                          </Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={9}>
                    <Row>
                      <Col md={12}>
                        <Form.Group
                          as={Col}
                          onChange={(e) => setCommentLink(e.target.value)}>
                          <Form.Label>
                            Link :{' '}
                            {commentLink != ''
                              ? commentLink?.toString().split(',')?.length
                              : ''}
                          </Form.Label>
                          <Form.Control as='textarea' rows={5} />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              )}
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
