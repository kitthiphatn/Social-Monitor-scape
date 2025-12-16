import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import UseMassageType from '@utils/MassageType'
import MassageListService from '@services/massageListService'

const massageListService = new MassageListService()

export default function MassageCreateModal({
  token,
  showAddMassageListModal,
  setShowAddMassageListModal,
  listMassage,
}) {
  const { types } = UseContent()
  const { errorNotify, successNotify } = UseToast()
  const { massageType } = UseMassageType()

  const [name, setName] = useState()
  const [type, setType] = useState(types[0]?.key)
  const [massageTypeIp, setMassageTypeIp] = useState(massageType[0]?.key)
  const [data, setData] = useState()

  const handleClose = () => {
    setShowAddMassageListModal(false)
    setName()
    setType()
    setData()
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await massageListService.createMassageList(token, {
      massageType: massageTypeIp,
      name,
      type,
      data,
    })
    if (res?.type !== 'error') {
      successNotify('เพิ่มข้อมูลสำเร็จ')
      listMassage()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showAddMassageListModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>เพิ่ม Massage List</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setMassageTypeIp(e.target.value)}>
                    <Form.Label>ชนิด :</Form.Label>
                    <Form.Control as='select'>
                      {massageType.map((type) => (
                        <option value={type.key}>{type.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => {
                      setName(e.target.value)
                    }}>
                    <Form.Label>หัวข้อ :</Form.Label>
                    <Form.Control required />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => setType(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control as='select'>
                      {types.map((type) => (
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
                    onChange={(e) => setData(e.target.value)}>
                    <Form.Label>
                      ชุดข้อความ :{' '}
                      {data != '' ? data?.toString().split(',')?.length : ''}
                    </Form.Label>
                    <Form.Control as='textarea' rows={5} />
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
