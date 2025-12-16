import './index.css'
import { useState } from 'react'
import { Button, Form, Col, Row } from 'react-bootstrap'
import FacebookService from '@services/facebookService'
import UseToast from '@utils/Toast'
import UseGroup from '@utils/Group'

const facebookService = new FacebookService()

export default function FacebookPost({ token, getAction }) {
  const { errorNotify, successNotify } = UseToast()
  const { groups } = UseGroup()

  const [group, setGroup] = useState('WA')
  const [msg, setMsg] = useState('')
  const [files, setFiles] = useState([])
  const [fileDatas, setFileDatas] = useState([])

  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await facebookService.Post(token, {
      msg,
      group,
      files,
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
    setMsg('')
    setFileDatas([])
    setFiles([])
  }
  const fileChangedHandler = (event) => {
    setFileDatas([])
    setFiles([])
    let fileTemps = []
    Array.from(event.target.files).map((file, index) => {
      // console.log('file', file)
      let reader = new FileReader()
      reader.onload = (e) => {
        fileTemps.push(e.target.result)

        setFileDatas(fileTemps)
      }
      reader.readAsDataURL(event.target.files[index])
      if (
        file.type !== 'image/png' &&
        file.type !== 'image/jpg' &&
        file.type !== 'image/jpeg'
      ) {
        errorNotify('File does not support. You must use .png, .jpg or .jpeg ')
        return false
      }
      if (file.size > 10e6) {
        errorNotify('Please upload a file smaller than 10 MB')
        return false
      }
    })
    setFiles(event.target.files)
  }
  return (
    <>
      <Form onSubmit={handleOnSave}>
        <Row>
          <Col md={5}>
            <Form.Group as={Col} onChange={(e) => setMsg(e.target.value)}>
              <Form.Label>ข้อความ :</Form.Label>
              <Form.Control as='textarea' value={msg} placeholder='สวัสดี' />
            </Form.Group>
          </Col>
          <Col md={5}>
            <Form.Group as={Col} onChange={fileChangedHandler}>
              <Form.Label>รูปภาพ :</Form.Label>
              <Form.Control type='file' multiple />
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
        <Row className='img-preview-container'>
          <div>
            {fileDatas.length > 0 &&
              fileDatas.map((fileData) => (
                <img src={fileData} className='img-preview' alt='preview' />
              ))}
          </div>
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
