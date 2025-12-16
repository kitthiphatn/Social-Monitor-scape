import './index.css'
import { useState, useEffect } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { useParams } from 'react-router-dom'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import UseToken from '@utils/Token'
import FacebookService from '@services/facebookService'
import { Col, Row, Form } from 'react-bootstrap'
import UseGroup from '@utils/Group'
import UseFacebookAction from '@utils/FacebookAction'

const facebookService = new FacebookService()
let token

export default function FacebookAction() {
  const { id } = useParams()

  const { groups } = UseGroup()
  const { actions } = UseFacebookAction()
  const { getToken } = UseToken()

  const [action, setAction] = useState([])

  useEffect(() => {
    token = getToken()
    getAction()
  }, [])

  const getAction = async () => {
    const res = await facebookService.getActionById(token, id)
    setAction(res)
  }
  const getType = (type) => {
    if (type === 'reaction') {
      return '0'
    } else if (type === 'post') {
      return '1'
    } else {
      return '2'
    }
  }
  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item href='/facebook'>Account Management</Breadcrumb.Item>
        <Breadcrumb.Item href='/facebook/actions'>
          Facebook Actions
        </Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Action
        </Breadcrumb.Item>
      </Breadcrumb>
      {action?._id && (
        <>
          <Tabs
            className='action-manage-react-tabs'
            defaultIndex={getType(action?.type)}>
            <TabList>
              <Tab key='like' disabled>
                <span>ไลค์</span>
              </Tab>
              <Tab key='post' disabled>
                <span>โพสต์</span>
              </Tab>
              <Tab key='share' disabled>
                <span>แชร์</span>
              </Tab>
            </TabList>
            <TabPanel key='like'>
              <Row>
                <Col md={6}>
                  <Form.Group as={Col}>
                    <Form.Label>Link :</Form.Label>
                    <Form.Control value={action.link} disabled />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group as={Col}>
                    <Form.Label>Action :</Form.Label>
                    <Form.Control
                      as='select'
                      disabled
                      defaultValue={action.actionKey}>
                      {actions.map((action) => (
                        <option value={action.key}>{action.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group as={Col}>
                    <Form.Label>Group :</Form.Label>
                    <Form.Control
                      as='select'
                      disabled
                      defaultValue={action.group}>
                      {groups.map((group) => (
                        <option value={group.key}>{group.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
            </TabPanel>
            <TabPanel key='post'>
              <Row>
                <Col md={5}>
                  <Form.Group as={Col}>
                    <Form.Label>ข้อความ :</Form.Label>
                    <Form.Control
                      as='textarea'
                      value={action.msg || ''}
                      disabled
                    />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group as={Col}>
                    <Form.Label>รูปภาพ :</Form.Label>
                    <Form.Control type='file' disabled />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group as={Col}>
                    <Form.Label>Group :</Form.Label>
                    <Form.Control
                      as='select'
                      disabled
                      defaultValue={action.group}>
                      {groups.map((group) => (
                        <option value={group.key}>{group.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
            </TabPanel>
            <TabPanel key='share'>
              <Row>
                <Col md={6}>
                  <Form.Group as={Col}>
                    <Form.Label>Link :</Form.Label>
                    <Form.Control value={action.link} disabled />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group as={Col}>
                    <Form.Label>Action :</Form.Label>
                    <Form.Control
                      as='select'
                      disabled
                      defaultValue={action.actionKey}>
                      {actions.map((action) => (
                        <option value={action.key}>{action.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group as={Col}>
                    <Form.Label>Group :</Form.Label>
                    <Form.Control
                      as='select'
                      disabled
                      defaultValue={action.group}>
                      {groups.map((group) => (
                        <option value={group.key}>{group.value}</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                </Col>
              </Row>
            </TabPanel>
          </Tabs>
          <Row className='img-container'>
            {action?.accounts?.map((account) => (
              <Col className='col' md={3}>
                <img
                  src={`${process.env.REACT_APP_BACKEND_URL}api/v1/file/img/token/${token}/${action.type}/${action.dirResult}/${account._id}.png`}
                  className='img-thumbnail'
                />
                <span></span>
                <br />
              </Col>
            ))}
          </Row>
        </>
      )}
    </>
  )
}
