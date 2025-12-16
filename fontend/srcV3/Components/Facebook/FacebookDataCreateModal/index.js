import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import thai_th from '@utils/DatePicker/thai_th'
import DatePicker from 'react-multi-date-picker'
import opacity from 'react-element-popper/animations/opacity'
import FacebookPageService from '@services/facebookPageService'

const facebookPageService = new FacebookPageService()

export default function FacebookDataCreateModal({
  token,
  showAddFacebookDataModal,
  setShowAddFacebookDataModal,
  shortName,
  getFacebookPageData,
}) {
  const { errorNotify, successNotify } = UseToast()

  const [selectedDate, setSelectedDate] = useState()
  const [links, setLinks] = useState()
  const handleClose = () => {
    setShowAddFacebookDataModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookPageService.addFacebookPageData(token, {
      pagename: shortName,
      links,
      date: selectedDate,
    })
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      getFacebookPageData()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddFacebookDataModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่มข้อมูล</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={9}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setLinks(e.target.value)
                    }}>
                    <Form.Label>Links :</Form.Label>
                    <Form.Control as='textarea' required rows={5} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group as={Col}>
                    <Form.Label>วันที่โพสต์ :</Form.Label>
                    <DatePicker
                      required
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
