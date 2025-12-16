import './index.css'
import { useState } from 'react'
import { Button, Form, Col, Row } from 'react-bootstrap'
import FacebookService from '@services/facebookService'
import UseToast from '@utils/Toast'
import UseGroup from '@utils/Group'

const facebookService = new FacebookService()

export default function FacebookLikePage({ token, getAction }) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()

  const [link, setLink] = useState()
  const [group, setGroup] = useState('WA')
  const [addFavorite, setAddFavorite] = useState(false)

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.LikePage(token, {
      link,
      group,
      addFavorite,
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
              <Form.Label>Link Page :</Form.Label>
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
            <Form.Group
              as={Col}
              onChange={(e) => setAddFavorite(e.target.checked)}>
              <Form.Label>Add Favorites :</Form.Label>
              <div className='flex'>
                <Form.Check
                  type='switch'
                  defaultChecked={false}
                  id='custom-switch'
                />
              </div>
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
