import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpRightFromSquare,
  faLink,
  faDatabase,
} from '@fortawesome/free-solid-svg-icons'
import UseContent from '@utils/Content'
import UseToken from '@utils/Token'
import ContentService from '@services/contentService'
import FacebookPageService from '@services/facebookPageService'
import ContentPreview from '@components/Content/ContentPreview'
const publicUrl = 'http://127.0.0.1:8086'

const contentService = new ContentService()
const facebookPageService = new FacebookPageService()
let token
export default function ContentEditModal({
  content,
  dataChange,
  showEditModal,
  setShowEditModal,
  listContent,
}) {
  console.log('dataChange', dataChange)
  const { getToken } = UseToken()
  const { errorNotify, successNotify } = UseToast()
  const { types, gens } = UseContent()
  const [contentType, setContentType] = useState()
  const [name, setName] = useState()
  const [previous, setPrevious] = useState()
  const [next, setNext] = useState()
  const [msg, setMsg] = useState()
  const [targetGen, setTargetGen] = useState()
  const [type, setType] = useState()
  const [tags, setTags] = useState()
  const [detail, setDetail] = useState()
  const [orgContent, setOrgContent] = useState([])
  const [source, setSource] = useState()
  const [pages, setPages] = useState([])
  const [page, setPage] = useState()
  const [isOrgPreview, setIsOrgPreview] = useState(false)
  const [isReuse, setIsReuse] = useState()

  useEffect(async () => {
    token = getToken()
    getFacebookPage()
  }, [])

  const getFacebookPage = async () => {
    const res = await facebookPageService.getFacebookPage(token)
    setPages([{}, ...res.filter((page) => page.active)])
  }

  const handleClose = () => {
    setOrgContent([])
    setShowEditModal(false)
    setIsOrgPreview(false)
    setPage()
  }

  const handleOnOrgPreview = () => {
    setIsOrgPreview(!isOrgPreview)
  }

  const editContent = async () => {
    const res = await contentService.editContent(token, dataChange?._id, {
      dir: dataChange?.dir,
      name,
      previous,
      next,
      contentType,
      msg,
      targetGen,
      tags,
      detail,
      source,
      type,
      isReuse,
    })
    if (res?.type !== 'error') {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      listContent()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  const postContent = async () => {
    const res = await contentService.postContent(token, dataChange, [page])
    if (res?.type !== 'error') {
      successNotify('สำเร็จ')
      handleClose()
    } else {
      errorNotify(res?.message || 'เกิดข้อผิดพลาด')
    }
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    console.log('page :>> ', page)
    if (page) {
      postContent()
    } else {
      editContent()
    }
  }

  const fileChangedHandler = (event) => {
    setOrgContent([])
    let fileTemps = []
    Array.from(event.target.files).map((file, index) => {
      console.log('file', file)
      let reader = new FileReader()
      reader.onload = (e) => {
        fileTemps.push(e.target.result)
      }
      reader.readAsDataURL(event.target.files[index])
      if (
        file.type !== 'image/png' &&
        file.type !== 'image/jpg' &&
        file.type !== 'image/jpeg' &&
        file.type !== 'video/mp4' &&
        file.type !== 'video/quicktime'
      ) {
        errorNotify(
          'File does not support. You must use .png, .jpg, .jpeg, quicktime or .mp4 ',
        )
        return false
      }
      if (file.size > 200e6) {
        errorNotify('Please upload a file smaller than 200 MB')
        return false
      }
    })
    setOrgContent(event.target.files)
  }
  const handleDelete = async () => {
    const res = await contentService.delete(token, dataChange._id)
    if (res?.type !== 'error') {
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
              <Modal.Title>แก้ใข Content</Modal.Title>
              <a
                className='link-to-page'
                href={dataChange?.source}
                target='_blink'>
                <span>
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </span>
              </a>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setContentType(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={dataChange?.contentType}>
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
                    onChange={(e) => setName(e.target.value)}>
                    <Form.Label>ชื่อ :</Form.Label>
                    <Form.Control defaultValue={dataChange?.name} />
                  </Form.Group>
                </Col>
                <Col md={7}>
                  <Form.Group as={Col} onChange={(e) => setMsg(e.target.value)}>
                    <Form.Label>ข้อความ :</Form.Label>
                    <Form.Control
                      as='textarea'
                      rows={3}
                      defaultValue={dataChange?.msg}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={3}>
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
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setType(e.target.value)}>
                    <Form.Label>Type :</Form.Label>
                    <Form.Control as='select' defaultValue={dataChange?.type}>
                      {types.map((t) => (
                        <option value={t.key}>{t.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setTags(e.target.value)}>
                    <Form.Label>Tags :</Form.Label>
                    <Form.Control defaultValue={dataChange?.tags} />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPrevious(e.target.value)}>
                    <Form.Label>Previous :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={dataChange?.previous}>
                      <option value=''>-</option>
                      {content.map((t) => (
                        <option value={t.dir}>{t.name}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setNext(e.target.value)}>
                    <Form.Label>Next :</Form.Label>
                    <Form.Control as='select' defaultValue={dataChange?.next}>
                      <option value=''>-</option>
                      {content.map((t) => (
                        <option value={t.dir}>{t.name}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setSource(e.target.value)}>
                    <Form.Label>
                      ต้นทาง :
                      <a
                        className='preview-btn'
                        href={dataChange?.source}
                        target='_blank'>
                        <FontAwesomeIcon icon={faLink} />
                      </a>
                    </Form.Label>
                    <Form.Control defaultValue={dataChange?.source} />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setIsReuse(e.target.checked)
                    }}>
                    <Form.Label>ใช้งานซ้ำ :</Form.Label>
                    <Form.Check
                      type='switch'
                      defaultChecked={dataChange?.isReuse}
                      id='custom-switch'
                    />
                  </Form.Group>
                </Col>
                <Col md={10}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDetail(e.target.value)}>
                    <Form.Label>รายละเอียด :</Form.Label>
                    <Form.Control
                      defaultValue={dataChange?.detail}
                      as='textarea'
                    />
                  </Form.Group>
                </Col>
                {/* <Col md={4}>
                  <Form.Group as={Col} onChange={fileChangedHandler}>
                    <Form.Label>
                      Org คอนเทนต์ :
                      <span
                        className={`preview-btn ${
                          isOrgPreview && 'preview-play'
                        }`}
                        onClick={handleOnOrgPreview}>
                        <FontAwesomeIcon icon={faPlay} />
                      </span>
                    </Form.Label>
                    <Form.Control type='file' multiple />
                  </Form.Group>
                </Col> */}
              </Row>
              <Row className='content-preview-container'>
                <a
                  className='content-preview-datadir'
                  target='_blink'
                  href={`${publicUrl}${dataChange?.dir.replace('public', '')}`}>
                  <FontAwesomeIcon icon={faDatabase} />
                </a>
                {!isOrgPreview &&
                  dataChange?.files?.length > 0 &&
                  dataChange?.files?.map((fileData) => (
                    <ContentPreview
                      token={token}
                      type={dataChange.contentType}
                      src={fileData}
                    />
                  ))}
                {isOrgPreview &&
                  dataChange?.orgContent?.length > 0 &&
                  dataChange?.orgContent?.map((fileData) => (
                    <ContentPreview
                      token={token}
                      type={dataChange.contentType}
                      src={fileData}
                    />
                  ))}
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group as={Col}>
                    <Form.Label>โพสต์แล้ว:</Form.Label>
                    <Form.Control as='select'>
                      {dataChange?.pagePost.map((page) => (
                        <option>{page}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setPage(e.target.value)}>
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
