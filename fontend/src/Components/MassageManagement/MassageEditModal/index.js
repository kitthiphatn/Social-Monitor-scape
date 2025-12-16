import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import UseMassageType from '@utils/MassageType'
import MassageListService from '@services/massageListService'

const massageListService = new MassageListService()

export default function MassageEditModal({
  token,
  massage,
  showEditMassageModal,
  setShowEditMassageModal,
  listMassage,
}) {
  const { types } = UseContent()
  const { massageType } = UseMassageType()
  const { errorNotify, successNotify } = UseToast()

  const [isLoading, setIsLoading] = useState(true)
  const [name, setName] = useState()
  const [type, setType] = useState()
  const [massageTypeIp, setMassageTypeIp] = useState()
  const [data, setData] = useState()

  useEffect(() => {
    if (massage?.name) {
      setName(massage.name)
      setType(massage.type)
      setMassageTypeIp(massage.massageType)
      setData(massage.data)
      setIsLoading(false)
    }
  }, [massage])

  const handleClose = () => {
    setShowEditMassageModal(false)
    setName()
    setType()
    setMassageTypeIp()
    setData()
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await massageListService.editMassageList(token, massage._id, {
      massageType: massageTypeIp,
      name,
      type,
      data,
    })
    if (res?.type !== 'error') {
      successNotify('แก้ใขข้อมูลสำเร็จ')
      listMassage()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleDelete = async () => {
    const res = await massageListService.deleteMassageList(token, massage._id)
    if (res?.type !== 'error') {
      successNotify('ลบข้อมูลสำเร็จ')
      listMassage()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showEditMassageModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>แก้ใข</Modal.Title>
            </Modal.Header>
            {!isLoading && (
              <Modal.Body>
                <Row>
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setMassageTypeIp(e.target.value)}>
                      <Form.Label>ชนิด :</Form.Label>
                      <Form.Control
                        as='select'
                        defaultValue={massage.massageType}>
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
                      <Form.Control defaultValue={name} required />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group
                      as={Col}
                      onChange={(e) => setType(e.target.value)}>
                      <Form.Label>ประเภท :</Form.Label>
                      <Form.Control as='select' defaultValue={massage.type}>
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
                      <Form.Control
                        as='textarea'
                        rows={5}
                        defaultValue={data}
                      />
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
