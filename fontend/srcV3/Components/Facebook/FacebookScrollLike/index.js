import './index.css'
import { useState } from 'react'
import { Button, Form, Col, Row } from 'react-bootstrap'
import FacebookService from '@services/facebookService'
import UseToast from '@utils/Toast'
import UseGroup from '@utils/Group'
import UseFacebookAction from '@utils/FacebookAction'

const facebookService = new FacebookService()

export default function FacebookScrollLike({ token, getAction }) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()
  const { actions } = UseFacebookAction()

  const [link, setLink] = useState(
    'https://www.facebook.com/?filter=favorites&sk=h_chr',
  )
  const [group, setGroup] = useState('WA')
  const [action, setAction] = useState(actions[0].key)
  const [count, setCount] = useState(20)

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.ScrollLike(token, {
      link,
      group,
      actionKey: action,
      count,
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
            <Form.Group as={Col} onChange={(e) => setCount(e.target.value)}>
              <Form.Label>Amount :</Form.Label>
              <Form.Control
                type='number'
                max={500}
                min={1}
                defaultValue={count}
              />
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
