import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import thai_th from '@utils/DatePicker/thai_th'
import DatePicker from 'react-multi-date-picker'
import opacity from 'react-element-popper/animations/opacity'
import FacebookPageService from '@services/facebookPageService'

const facebookPageService = new FacebookPageService()

export default function FacebookDataJsonCreateModal({
  token,
  showAddJsonFacebookDataModal,
  setShowAddJsonFacebookDataModal,
  shortName,
  getFacebookPageData,
}) {
  const { errorNotify, successNotify } = UseToast()

  const [links, setLinks] = useState()
  const handleClose = () => {
    setShowAddJsonFacebookDataModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookPageService.addFacebookPageData(token, {
      pagename: shortName,
      links,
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
        show={showAddJsonFacebookDataModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่มข้อมูลJson</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={12}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setLinks(e.target.value)
                    }}>
                    <Form.Label>Links :</Form.Label>
                    <Form.Control as='textarea' required rows={5} />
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
