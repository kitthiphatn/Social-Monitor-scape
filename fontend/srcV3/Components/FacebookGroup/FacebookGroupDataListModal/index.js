import './index.css'
import React, { useState } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseContent from '@utils/Content'
import FacebookGroupService from '@services/facebookGroupService'

const facebookGroupService = new FacebookGroupService()

export default function FacebookGroupDataListModal({
  token,
  showDataListModal,
  setShowDataListModal,
}) {
  const { types } = UseContent()
  const [length, setLength] = useState()
  const [name, setName] = useState([])
  const [link, setLink] = useState([])
  const filterFacebookGroup = async (type) => {
    const res = await facebookGroupService.getGroupByType(token, type)
    if (res?.length) {
      setLength(res.length)
      setName(res.groups.map((g) => `"${g.name}"`))
      setLink(res.groups.map((g) => `'${g.link}'`))
    }
  }
  const handleClose = () => {
    setShowDataListModal(false)
  }

  return (
    <>
      <Modal
        show={showDataListModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Modal.Header closeButton>
            <Modal.Title>Facebook Group Data List</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <select
              class='form-select'
              onChange={(e) => filterFacebookGroup(e.target.value)}>
              <option value='-' selected>
                -
              </option>
              {types.map((t) => (
                <option value={t.key}>{t.value}</option>
              ))}
            </select>
            <Row>
              <Col className='length'>จำนวน : {length}</Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>ชื่อกลุ่ม :</Form.Label>
                  <Form.Control as='textarea' rows={10} value={`[${name}]`} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Links :</Form.Label>
                  <Form.Control as='textarea' rows={10} value={`[${link}]`} />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant='secondary' onClick={handleClose}>
              ปิด
            </Button>
          </Modal.Footer>
        </>
      </Modal>
    </>
  )
}
