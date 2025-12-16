import './index.css'
import { useState, useEffect } from 'react'
import { Button, Form, Col, Row } from 'react-bootstrap'
import FacebookService from '@services/facebookService'
import MassageListService from '@services/massageListService'
import UseToast from '@utils/Toast'
import UseGroup from '@utils/Group'

const facebookService = new FacebookService()
const massageListService = new MassageListService()

export default function FacebookComment({ token, getAction }) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()

  const [link, setLink] = useState()
  const [group, setGroup] = useState('W')
  const [massageId, setMassageId] = useState()
  const [massageList, setMassageList] = useState()

  const getMassageList = async () => {
    const res = await massageListService.listMassage(token)
    console.log('res :>> ', res)
    if (res?.type !== 'error') {
      setMassageList(res.filter((r) => r.massageType === 'comment'))
      setMassageId(res?.filter((r) => r.massageType === 'comment')[0]?._id)
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  useEffect(() => {
    getMassageList()
  }, [])
  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.Comment(token, {
      link,
      massageId,
      group,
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
              <Form.Control value={link} required />
            </Form.Group>
          </Col>
          <Col md={2}>
            <Form.Group as={Col} onChange={(e) => setMassageId(e.target.value)}>
              <Form.Label>ชุดข้อความ :</Form.Label>
              <Form.Control as='select' defaultValue={massageId}>
                {massageList?.map((massage) => (
                  <option value={massage._id}>{massage.name}</option>
                ))}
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
