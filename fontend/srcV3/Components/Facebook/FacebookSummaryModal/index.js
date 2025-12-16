import './index.css'
import React, { useState, useEffect } from 'react'
import { Button, Modal, Form, Col, Row } from 'react-bootstrap'
import UseToast from '@utils/Toast'
import thai_th from '@utils/DatePicker/thai_th'
import DatePicker from 'react-multi-date-picker'
import opacity from 'react-element-popper/animations/opacity'
import FacebookPageService from '@services/facebookPageService'

const facebookPageService = new FacebookPageService()

const CurrencyFormat = (text) => {
  return text.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export default function FacebookSummaryModal({
  token,
  showSumModal,
  setShowSumModal,
  shortName,
}) {
  const { errorNotify, successNotify } = UseToast()
  const [fromeDate, setFromeDate] = useState()
  const [toDate, setToDate] = useState()
  const [total, setTotal] = useState()
  const [totalIRC, setTotalIRC] = useState()
  const [totalDCM, setTotalDCM] = useState()
  const [totalIRCLike, setTotalIRCLike] = useState()
  const [totalDCMLike, setTotalDCMLike] = useState()
  const [totalIRCComment, setTotalIRCComment] = useState(0)
  const [totalDCMComment, setTotalDCMComment] = useState(0)
  const [totalIRCShare, setTotalIRCShare] = useState()
  const [totalDCMShare, setTotalDCMShare] = useState()
  const handleClose = () => {
    setShowSumModal(false)
  }

  const handleOnSave = async (e) => {
    e.preventDefault()
    console.log('fromeDate', fromeDate)
    console.log('toDate', toDate)
    const res = await facebookPageService.getSummaryFacebookPageData(token, {
      pagename: shortName,
      fromeDate,
      toDate,
    })
    if (res?.type !== 'error') {
      // successNotify('เพิ่มข้อมูลสำเร็จ')
      setTotal(res.total)
      setTotalIRC(res.totalIRC)
      setTotalDCM(res.totalDCM)
      setTotalIRCLike(res.totalIRCLike)
      setTotalDCMLike(res.totalDCMLike)
      setTotalIRCComment(res.totalIRCComment)
      setTotalDCMComment(res.totalDCMComment)
      setTotalIRCShare(res.totalIRCShare)
      setTotalDCMShare(res.totalDCMShare)
    } else {
      errorNotify('เกิดข้อผิดพลาด')
    }
  }

  return (
    <>
      <Modal
        show={showSumModal}
        onHide={handleClose}
        backdrop='static'
        keyboard={false}
        centered
        size='lg'>
        <>
          <Form onSubmit={handleOnSave}>
            <Modal.Header closeButton>
              <Modal.Title>สรุปรายงาน</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row>
                <Col md={5}>
                  <Form.Group as={Col}>
                    <Form.Label>วันที่โพสต์ : </Form.Label>
                    <DatePicker
                      required
                      inputClass='form-control'
                      locale={thai_th}
                      format='DD/MMMM/YYYY'
                      animations={[opacity()]}
                      onChange={(date) => {
                        if (date) {
                          setFromeDate(
                            new Date(date.year, date.month.index, date.day),
                          )
                        }
                      }}
                    />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group as={Col}>
                    <Form.Label>วันที่โพสต์ : </Form.Label>
                    <DatePicker
                      required
                      inputClass='form-control'
                      locale={thai_th}
                      format='DD/MMMM/YYYY'
                      animations={[opacity()]}
                      onChange={(date) => {
                        if (date) {
                          setToDate(
                            new Date(date.year, date.month.index, date.day),
                          )
                        }
                      }}
                    />
                  </Form.Group>
                </Col>
              </Row>
              {total ? (
                <>
                  <hr />
                  <Row>
                    <Col md={3}>
                      <span>คอนเทนต์รวม : {total}</span>
                    </Col>
                    <Col md={3}>
                      <span>
                        ยอด Like รวม :{' '}
                        {CurrencyFormat(totalIRCLike + totalDCMLike)}
                      </span>
                    </Col>
                    <Col md={3}>
                      <span>
                        ยอด Share รวม :{' '}
                        {CurrencyFormat(totalIRCShare + totalDCMShare)}
                      </span>
                    </Col>
                  </Row>
                  <hr />
                  <Row>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>คอนเทนต์ IRC :</Form.Label>
                        <Form.Control value={totalIRC} disabled />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>ยอด Like :</Form.Label>
                        <Form.Control
                          value={CurrencyFormat(totalIRCLike)}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>ยอด comment :</Form.Label>
                        <Form.Control
                          value={CurrencyFormat(totalIRCComment)}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>ยอด Share :</Form.Label>
                        <Form.Control
                          value={CurrencyFormat(totalIRCShare)}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>คอนเทนต์ DCM :</Form.Label>
                        <Form.Control value={totalDCM} disabled />
                      </Form.Group>
                    </Col>{' '}
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>ยอด Like :</Form.Label>
                        <Form.Control
                          value={CurrencyFormat(totalDCMLike)}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>ยอด comment :</Form.Label>
                        <Form.Control
                          value={CurrencyFormat(totalDCMComment)}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>ยอด Share :</Form.Label>
                        <Form.Control
                          value={CurrencyFormat(totalDCMShare)}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </>
              ) : null}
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
