import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseGroup from '@utils/Group'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'
import FacebookGroupService from '@services/facebookGroupService'
import FacebookService from '@services/facebookService'

const facebookGroupService = new FacebookGroupService()
const facebookService = new FacebookService()

export default function FacebookGroupJoinModal({
  token,
  showJoinGroupModal,
  setShowJoinGroupModal,
  listGroup,
}) {
  const { types } = UseContent()
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  groups.shift()

  const [accounts, setAccounts] = useState([])
  const [shortName, setShortName] = useState()
  const [type, setType] = useState()
  const [length, setLength] = useState()
  const [name, setName] = useState([])
  const [link, setLink] = useState([])

  useEffect(() => {
    if (token) {
      getAccount()
      filterFacebookGroup('IRC')
    }
  }, [token])
  useEffect(() => {
    setShortName(accounts[0]?.facebookId)
  }, [accounts])
  const getAccount = async () => {
    const res = await facebookService.getAccounts(token)
    if (res) {
      setAccounts(
        res.filter((a) => a.status === 'true' && a.platform === 'Facebook'),
      )
    }
  }
  const filterFacebookGroup = async (type) => {
    setType(type)
    const res = await facebookGroupService.getGroupByType(token, type)
    if (res?.length) {
      setLength(res.length)
      setName(res.groups.map((g) => `"${g.name}"`))
      setLink(res.groups.map((g) => `'${g.link}'`))
    } else {
      setLength()
      setName([])
      setLink([])
    }
  }
  const handleClose = () => {
    setShowJoinGroupModal(false)
    setShortName()
    setType()
    setLength()
    setName([])
    setLink([])
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookGroupService.autoJoinGroup(token, {
      shortName,
      type,
    })
    if (res?.type !== 'error') {
      successNotify('กำลังดำเนินการ...')
      listGroup()
      handleClose()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showJoinGroupModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>Facebook Join Groups</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={7}>
                  {accounts && (
                    <Form.Group
                      as={Col}
                      onChange={(e) => {
                        setShortName(e.target.value)
                      }}>
                      <Form.Label>ชื่อ :</Form.Label>
                      <Form.Control as='select'>
                        {accounts &&
                          accounts.map((account) => (
                            <option value={account.facebookId}>
                              {account.fullName}
                            </option>
                          ))}
                      </Form.Control>
                    </Form.Group>
                  )}
                </Col>
                <Col md={4}>
                  <Form.Group
                    as={Col}
                    onChange={(e) => filterFacebookGroup(e.target.value)}>
                    <Form.Label>ประเภท :</Form.Label>
                    <Form.Control as='select' defaultValue={type}>
                      {types.map((type) => (
                        <option value={type.key}>{type.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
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
