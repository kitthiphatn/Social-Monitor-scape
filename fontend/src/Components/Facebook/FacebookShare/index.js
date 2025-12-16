import './index.css'
import { useState, useEffect } from 'react'
import { Button, Form, Col, Row } from 'react-bootstrap'
import FacebookService from '@services/facebookService'
import UseToast from '@utils/Toast'
import UseGroup from '@utils/Group'

const facebookService = new FacebookService()

export default function FacebookShare({ token, getAction }) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  const [msg, setMsg] = useState('')
  const [link, setLink] = useState()
  const [group, setGroup] = useState('W')
  const [target, setTarget] = useState('3')
  const [amount, setAmount] = useState(25)

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.Share(token, {
      msg,
      link,
      group,
      amount,
      targetKey: target,
    })
    if (res?.type !== 'error') {
      successNotify('สำเร็จ')
      getAction()
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleOnClear = async (e) => {
    e.preventDefault()
    setLink('')
  }
  return (
    <>
      <Form onSubmit={handleOnSave}>
        <Row>
          <Col md={6}>
            <Form.Group as={Col} onChange={(e) => setLink(e.target.value)}>
              <Form.Label>Link :</Form.Label>
              <Form.Control value={link} />
            </Form.Group>
          </Col>
          <Col md={2}>
            <Form.Group as={Col} onChange={(e) => setTarget(e.target.value)}>
              <Form.Label>Target :</Form.Label>
              <Form.Control as='select'>
                <option value='3'>แชร์ไปยังกลุ่ม</option>
                <option value='1'>แชร์ไปยังฟีด</option>
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={2}>
            <Form.Group as={Col} onChange={(e) => setGroup(e.target.value)}>
              <Form.Label>Group :</Form.Label>
              <Form.Control as='select' defaultValue={group}>
                {groups.map((group) => (
                  <option value={group.key}>{group.value}</option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={2}>
            <Form.Group as={Col} onChange={(e) => setAmount(e.target.value)}>
              <Form.Label>Amount :</Form.Label>
              <Form.Control
                type='number'
                max={50}
                min={1}
                defaultValue={amount}
              />
            </Form.Group>
          </Col>
          <Col md={5}>
            <Form.Group as={Col} onChange={(e) => setMsg(e.target.value)}>
              <Form.Label>ข้อความ :</Form.Label>
              <Form.Control as='textarea' value={msg} />
            </Form.Group>
          </Col>
        </Row>
        <Row className='footer'>
          <Col md={2} className='col-footer'>
            <Button variant='secondary' onClick={handleOnClear}>
              ล้างข้อมูล
            </Button>
            <Button variant='primary' type='submit'>
              บันทึก
            </Button>
          </Col>
        </Row>
      </Form>
    </>
  )
}
