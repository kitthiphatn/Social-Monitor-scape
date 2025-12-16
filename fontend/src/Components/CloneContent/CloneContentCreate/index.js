import './index.css'
import { useState, useEffect } from 'react'
import { Button, Form, Col, Row } from 'react-bootstrap'
import ContentService from '@services/contentService'
import UseToast from '@utils/Toast'
import UseContent from '@utils/Content'

const contentService = new ContentService()

export default function CloneContentCreate({ token, content, listContent }) {
  const { errorNotify, successNotify } = UseToast()
  const { types, gens } = UseContent()
  const [name, setName] = useState('')
  const [previous, setPrevious] = useState('')
  const [next, setNext] = useState('')
  const [msg, setMsg] = useState('')
  const [targetGen, setTargetGen] = useState('ALL')
  const [source, setSource] = useState('')
  const [type, setType] = useState('thrrma')
  const [tags, setTags] = useState('')
  const [files, setFiles] = useState([])
  const [fileDatas, setFileDatas] = useState([])

  useEffect(() => {
    console.log('msg', msg)
    console.log('name', name)
    return () => {
      if (msg && msg.length > 40) {
        const tempName = msg.substr(0, 40)
        if (!name) setName(tempName)
      }
    }
  }, [msg])
  const handleOnSave = async (e) => {
    e.preventDefault()
    const res = await contentService.createContent(token, {
      name,
      previous,
      next,
      msg,
      files,
      targetGen,
      source,
      type,
      tags,
    })
    if (res?.type !== 'error') {
      successNotify('สำเร็จ')
      listContent()
      handleOnClear(e)
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }
  const handleOnClear = async (e) => {
    e.preventDefault()
    // setMsg('')
    setFileDatas([])
    setFiles([])
    // setSource('')
    setTargetGen('ALL')
  }
  const fileChangedHandler = (event) => {
    setFileDatas([])
    setFiles([])
    let fileTemps = []
    Array.from(event.target.files).map((file, index) => {
      console.log('file', file)
      let reader = new FileReader()
      reader.onload = (e) => {
        fileTemps.push(e.target.result)

        setFileDatas(fileTemps)
      }
      reader.readAsDataURL(event.target.files[index])
      if (
        file.type !== 'image/png' &&
        file.type !== 'image/jpg' &&
        file.type !== 'image/jpeg' &&
        file.type !== 'video/mp4' &&
        file.type !== 'video/quicktime'
      ) {
        errorNotify(
          'File does not support. You must use .png, .jpg, .jpeg, quicktime or .mp4 ',
        )
        return false
      }
      if (file.size > 200e6) {
        errorNotify('Please upload a file smaller than 200 MB')
        return false
      }
    })
    setFiles(event.target.files)
  }
  return (
    <>
      <Form onSubmit={handleOnSave}>
        <Row>
          <Col md={3}>
            <Form.Group as={Col} onChange={(e) => setName(e.target.value)}>
              <Form.Label>ชื่อ :</Form.Label>
              <Form.Control value={name} />
            </Form.Group>
          </Col>
          <Col md={5}>
            <Form.Group as={Col} onChange={(e) => setMsg(e.target.value)}>
              <Form.Label>ข้อความ :</Form.Label>
              <Form.Control as='textarea' value={msg} />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group as={Col} onChange={fileChangedHandler}>
              <Form.Label>คอนเทนต์ :</Form.Label>
              <Form.Control type='file' multiple />
            </Form.Group>
          </Col>
        </Row>
        <Row>
          <Col md={2}>
            <Form.Group as={Col} onChange={(e) => setTargetGen(e.target.value)}>
              <Form.Label>Gen :</Form.Label>
              <Form.Control as='select' defaultValue='ALL'>
                {gens.map((g) => (
                  <option value={g.key}>{g.text}</option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={1}>
            <Form.Group as={Col} onChange={(e) => setType(e.target.value)}>
              <Form.Label>Type :</Form.Label>
              <Form.Control as='select' value={type}>
                {types.map((t) => (
                  <option value={t.key}>{t.value}</option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group as={Col} onChange={(e) => setTags(e.target.value)}>
              <Form.Label>Tags :</Form.Label>
              <Form.Control />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group as={Col} onChange={(e) => setPrevious(e.target.value)}>
              <Form.Label>Previous :</Form.Label>
              <Form.Control as='select'>
                <option value=''>-</option>
                {content.map((t) => (
                  <option value={t.dir}>{t.name}</option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group as={Col} onChange={(e) => setNext(e.target.value)}>
              <Form.Label>Next :</Form.Label>
              <Form.Control as='select'>
                <option value=''>-</option>
                {content.map((t) => (
                  <option value={t.dir}>{t.name}</option>
                ))}
              </Form.Control>
            </Form.Group>
          </Col>
        </Row>
        <Row>
          <Col md={3}>
            <Form.Group as={Col} onChange={(e) => setSource(e.target.value)}>
              <Form.Label>ต้นทาง :</Form.Label>
              <Form.Control value={source} />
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
