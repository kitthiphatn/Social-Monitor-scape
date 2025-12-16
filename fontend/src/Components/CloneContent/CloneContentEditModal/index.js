import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpRightFromSquare,
  faLink,
} from '@fortawesome/free-solid-svg-icons'
import UseContent from '@utils/Content'
import UseToken from '@utils/Token'
import CloneContentService from '@services/cloneContentService'
import FacebookPageService from '@services/facebookPageService'
import ContentPreview from '@components/Content/ContentPreview'
import FacebookService from '@services/facebookService'

const facebookService = new FacebookService()
const cloneContentService = new CloneContentService()
const facebookPageService = new FacebookPageService()
let token
function isSuccessResponse(res) {
  return (
    res?.status === 200 ||
    res?.status === 201 ||
    res?.statusCode === 200 ||
    res?.statusCode === 201
  )
}
export default function CloneContentEditModal({
  dataChange,
  showEditModal,
  setShowEditModal,
  listContent,
}) {
  const { getToken } = UseToken()
  const { errorNotify, successNotify } = UseToast()
  const { types, gens } = UseContent()
  const [contentType, setContentType] = useState()
  const [pageName, setPageName] = useState()
  const [displayName, setDisplayName] = useState()
  const [previous, setPrevious] = useState()
  const [next, setNext] = useState()
  const [msg, setMsg] = useState()
  const [files, setFiles] = useState()
  const [firstCommentMsg, setFirstCommentMsg] = useState()
  const [targetGen, setTargetGen] = useState()
  const [type, setType] = useState()
  const [tags, setTags] = useState()
  const [link, setLink] = useState()
  const [pages, setPages] = useState([])
  const [page, setPage] = useState()
  const [finished, setIsFinished] = useState()
  const [isReuse, setIsReuse] = useState()
  const [isError, setIsError] = useState()
  const [loaded, setLoaded] = useState(false)
  const [targetPage, setTargetPage] = useState()
  const [targetAccount, setTargetAccount] = useState()
  const [accounts, setAccounts] = useState([])

  useEffect(async () => {
    token = getToken()
    getFacebookPage()
    getAccount()
  }, [])

  const getContentById = async (id) => {
    const res = await cloneContentService.getContentById(token, id)
    if (res) {
      setLink(res?.link)
      setMsg(res?.msg)
      setFiles(res?.files)
      setContentType(res?.contentType)
      setPageName(res?.pageName)
      setDisplayName(res?.displayName)
      setNext(res?.next)
      setFirstCommentMsg(res?.firstCommentMsg)
      setTargetGen(res?.targetGen)
      setType(res?.type)
      setTags(res?.tags)
      setPage(res?.page)
      setIsFinished(res?.finished)
      setIsReuse(res?.isReuse)
      setIsError(res?.isError)
      setLoaded(true)
      dataChange.link = res?.link
    }
    console.log('res :>> ', res)
  }

  useEffect(() => {
    if (dataChange?._id) {
      getContentById(dataChange?._id)
    }
  }, [dataChange])

  const getFacebookPage = async () => {
    const res = await facebookPageService.getFacebookPage(token)
    setPages([{}, ...res.filter((page) => page.active)])
  }
  const getAccount = async () => {
    const res = await facebookService.getAccounts(token)
    setAccounts([{}, ...res.filter((acc) => acc.status === 'true')])
  }

  const handleClose = () => {
    setShowEditModal(false)
    setLoaded(false)
    setTargetPage()
    setTargetAccount()
  }

  const editContent = async () => {
    const res = await cloneContentService.editCloneContent(token, {
      link,
      contentType,
      pageName,
      displayName,
      msg,
      firstCommentMsg,
      targetGen,
      type,
      tags,
      previous,
      next,
      finished,
      isReuse,
      isError,
    })
    console.log('res :>> ', res)
    if (isSuccessResponse(res)) {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      listContent()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  const postContent = async (targetType, target) => {
    const res = await cloneContentService.postContent(token, dataChange, {
      target,
      targetType,
    })
    console.log('res :>> ', res)
    if (isSuccessResponse(res)) {
      successNotify('สำเร็จ')
      handleClose()
    } else {
      errorNotify(res?.message || 'เกิดข้อผิดพลาด')
    }
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    console.log('targetPage :>> ', targetPage)
    if (targetAccount) {
      postContent('account', targetAccount)
    } else if (targetPage) {
      postContent('page', targetPage)
    } else {
      editContent()
    }
  }
  const handleDelete = async () => {
    const res = await cloneContentService.delete(token, dataChange._id)
    if (isSuccessResponse(res)) {
      successNotify('ลบข้อมูลสำเร็จ')
      listContent()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  return (
    <>
      <Modal
        show={showEditModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>Edit Clone Content</Modal.Title>
              <a className='link-to-page' href={link} target='_blink'>
                <span>
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </span>
              </a>
            </Modal.Header>
            {loaded && (
              <Modal.Body>
                <Row>
                  <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setContentType(e.target.value)}>
                      <Form.Label>ประเภท :</Form.Label>
                      <Form.Control as='select' defaultValue={contentType}>
                        <option value='img'>รูปภาพ</option>
                        <option value='album'>อัลบั้ม</option>
                        <option value='video'>วีดีโอ</option>
                        <option value='reel'>reel</option>
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setPageName(e.target.value)}>
                      <Form.Label>เพจ :</Form.Label>
                      <Form.Control defaultValue={pageName} />
                    </Form.Group>
                  </Col>
                  <Col md={7}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setMsg(e.target.value)}>
                      <Form.Label>ข้อความ :</Form.Label>
                      <Form.Control as='textarea' rows={3} defaultValue={msg} />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => {
                        setIsFinished(e.target.checked)
                      }}>
                      <Form.Label>สมบูรณ์ :</Form.Label>
                      <Form.Check
                        type='switch'
                        defaultChecked={finished}
                        id='custom-switch'
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => {
                        setIsReuse(e.target.checked)
                      }}>
                      <Form.Label>ใช้งานซ้ำ :</Form.Label>
                      <Form.Check
                        type='switch'
                        defaultChecked={isReuse}
                        id='custom-switch'
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => {
                        setIsError(e.target.checked)
                      }}>
                      <Form.Label>Error :</Form.Label>
                      <Form.Check
                        type='switch'
                        defaultChecked={isError}
                        id='custom-switch'
                      />
                    </Form.Group>
                  </Col>
                  {/* <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setTargetGen(e.target.value)}>
                    <Form.Label>Gen :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={dataChange?.targetGen}>
                      {gens.map((g) => (
                        <option value={g.key}>{g.text}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col> */}
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setType(e.target.value)}>
                      <Form.Label>Type :</Form.Label>
                      <Form.Control as='select' value={type}>
                        {types.map((t) => (
                          <option value={t.key}>{t.value}</option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setTags(e.target.value)}>
                      <Form.Label>Tags :</Form.Label>
                      <Form.Control defaultValue={tags} />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  {dataChange.platform != 'TikTok' ? (
                    <Col md={4}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => setFirstCommentMsg(e.target.value)}>
                        <Form.Label>คอมเม้นแรก :</Form.Label>
                        <Form.Control
                          as='textarea'
                          rows={1}
                          defaultValue={firstCommentMsg}
                        />
                      </Form.Group>
                    </Col>
                  ) : (
                    <Col md={4}>
                      <Form.Group
                        as={Col}
                        onChange={(e) => setDisplayName(e.target.value)}>
                        <Form.Label>displayName :</Form.Label>
                        <Form.Control
                          as='textarea'
                          rows={1}
                          defaultValue={displayName}
                        />
                      </Form.Group>
                    </Col>
                  )}
                  {/* <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPrevious(e.target.value)}>
                    <Form.Label>Previous :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={dataChange?.previous}>
                      <option value=''>-</option>
                      {content.map((t) => (
                        <option value={t.dir}>{t.msg}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col> */}
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setNext(e.target.value)}>
                      <Form.Label>Next :</Form.Label>
                      <Form.Control as='select' defaultValue={next}>
                        <option value=''>-</option>
                        {/* {content.map((t) => (
                          <option value={t.dir}>{t.msg}</option>
                        ))} */}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setLink(e.target.value)}>
                      <Form.Label>
                        ต้นทาง :
                        <a className='preview-btn' href={link} target='_blank'>
                          <FontAwesomeIcon icon={faLink} />
                        </a>
                      </Form.Label>
                      <Form.Control defaultValue={link} />
                    </Form.Group>
                  </Col>
                </Row>
                <Row className='content-preview-container'>
                  {files?.length > 0 &&
                    files?.map((fileData) => (
                      <ContentPreview
                        token={token}
                        type={contentType}
                        src={fileData}
                      />
                    ))}
                </Row>

                {/* <Col md={6}>
                  <Form.Group as={Col}>
                    <Form.Label>โพสต์แล้ว:</Form.Label>
                    <Form.Control as='select'>
                      {dataChange?.pagePost.map((page) => (
                        <option>{page}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col> */}
                <Row>
                  <Col md={6}>
                    {' '}
                    <Form.Group
                      as={Col}
                      onChange={(e) => setTargetAccount(e.target.value)}>
                      <Form.Label>โพสต์ to account :</Form.Label>
                      <Form.Control as='select'>
                        {accounts.map((acc) => (
                          <option value={acc._id}> {acc.fullName}</option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setTargetPage(e.target.value)}>
                      <Form.Label>โพสต์ to page :</Form.Label>
                      <Form.Control as='select'>
                        {pages.map((page) => (
                          <option value={page._id}>{page.name}</option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                </Row>
              </Modal.Body>
            )}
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
