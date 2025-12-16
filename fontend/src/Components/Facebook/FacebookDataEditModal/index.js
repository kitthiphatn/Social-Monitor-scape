import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseDimension from '@utils/Dimension'
import UseFacebookPostType from '@utils/FacebookPostType'
import UseFacebookPostCategory from '@utils/FacebookPostCategory'
import UseToast from '@utils/Toast'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import thai_th from '@utils/DatePicker/thai_th'
import DatePicker from 'react-multi-date-picker'
import opacity from 'react-element-popper/animations/opacity'
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons'
import FacebookPageService from '@services/facebookPageService'

const facebookPageService = new FacebookPageService()

export default function FacebookDataEditModal({
  token,
  dataChange,
  showDataEditModal,
  setShowDataEditModal,
  getFacebookPageData,
}) {
  const { errorNotify, successNotify } = UseToast()
  const { dimensions } = UseDimension()
  const { types } = UseFacebookPostType()
  const { categories } = UseFacebookPostCategory()

  const [selectedDate, setSelectedDate] = useState(dataChange?.date)
  const [title, setTitle] = useState()
  const [dimension, setDimension] = useState()
  const [type, setType] = useState()
  const [like, setLike] = useState()
  const [share, setShare] = useState()
  const [comment, setComment] = useState()
  const [detail, setDetail] = useState()
  const [hashtag, setHashtag] = useState()
  const [category, setCategory] = useState()

  const handleClose = () => {
    setShowDataEditModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookPageService.editFacebookPageData(
      token,
      dataChange?._id,
      {
        title,
        detail,
        dimension,
        type,
        category,
        like,
        share,
        comment,
        hashtag,
        date: selectedDate,
      },
    )
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      getFacebookPageData()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  const handleDelete = async () => {
    const res = await facebookPageService.deleteAccount(token, dataChange._id)
    if (res?.type !== 'error') {
      successNotify('ลบข้อมูลสำเร็จ')
      getFacebookPageData()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        key={dataChange?._id}
        show={showDataEditModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>แก้ใขข้อมูล</Modal.Title>
              <Button
                className='open-browser'
                variant='link'
                target='_blank'
                href={dataChange?.linkPost}>
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </Button>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setTitle(e.target.value)
                    }}>
                    <Form.Label>เรื่อง :</Form.Label>
                    <Form.Control defaultValue={dataChange?.title} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDimension(e.target.value)}>
                    <Form.Label>มิติ :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={dataChange?.dimension}>
                      {dimensions.map((dimension) => (
                        <option value={dimension.key}>{dimension.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group as={Col}>
                    <Form.Label>วันที่โพสต์ :</Form.Label>
                    <DatePicker
                      required
                      value={dataChange?.date}
                      inputClass='form-control'
                      locale={thai_th}
                      format='DD/MMMM/YYYY'
                      animations={[opacity()]}
                      onChange={(date) => {
                        if (date) {
                          setSelectedDate(
                            new Date(date.year, date.month.index, date.day),
                          )
                        }
                      }}
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setCategory(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control
                      as='select'
                      defaultValue={dataChange?.category}>
                      {categories.map((category) => (
                        <option value={category.key}>{category.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setType(e.target.value)}>
                    <Form.Label>ชนิด :</Form.Label>
                    <Form.Control as='select' defaultValue={dataChange?.type}>
                      {types.map((type) => (
                        <option value={type.key}>{type.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setLike(e.target.value)
                    }}>
                    <Form.Label>ยอดไลก์ :</Form.Label>
                    <Form.Control
                      type='number'
                      defaultValue={dataChange?.like}
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setComment(e.target.value)
                    }}>
                    <Form.Label>ยอดคอมเม้นต์ :</Form.Label>
                    <Form.Control
                      type='number'
                      defaultValue={dataChange?.comment}
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setShare(e.target.value)
                    }}>
                    <Form.Label>ยอดแชร์ :</Form.Label>
                    <Form.Control
                      type='number'
                      defaultValue={dataChange?.share}
                    />
                  </Form.Group>
                </Col>
                <Col md={7}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setDetail(e.target.value)}>
                    <Form.Label>เนื้อหา :</Form.Label>
                    <Form.Control
                      as='textarea'
                      value={dataChange?.detail || ''}
                      rows={5}
                    />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setHashtag(e.target.value)}>
                    <Form.Label>แฮชแท็ก :</Form.Label>
                    <Form.Control
                      as='textarea'
                      value={dataChange?.hashtag || ''}
                      rows={3}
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
