import './index.css'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import Card from 'react-bootstrap/Card'
import { Button, Col, Row } from 'react-bootstrap'
import card_user_img from '@images/card-user.jpeg'
import card_facebook_page_img from '@images/card-facebook-page.jpeg'
import card_facebook_img from '@images/card-facebook.png'
import card_routine_img from '@images/card-routine.jpg'
import card_facebook_group_img from '@images/card-facebook-group.jpg'
import card_login_img from '@images/card-login.jpg'
import card_twitter_img from '@images/card-twitter.jpeg'
import card_tiktok_img from '@images/card-tiktok.jpg'
import card_facebook_page_analytic_img from '@images/card-facebook-page-analytic.png'
import card_message_img from '@images/card-message.jpg'
import card_content_img from '@images/card-content.png'
import card_clone_content_img from '@images/card-clone-content.jpg'

export default function Dashboard() {
  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item active href='#'>
          Home
        </Breadcrumb.Item>
      </Breadcrumb>
      <div className='card-container'>
        <Row className='row-card-container'>
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_user_img} />
              <Card.Body>
                <Card.Title>User Management</Card.Title>
                <Card.Text>
                  User Management is the process of managing users and their
                  roles to control who can access a system. &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/system/users'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          {/* <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_facebook_page_analytic_img} />
              <Card.Body>
                <Card.Title>Facebook Page Analytics</Card.Title>
                <Card.Text>
                  Some quick example text to build on the card title and make up
                  the bulk of the card's content. &nbsp; &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/facebook_page_analytic'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col> */}
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_login_img} />
              <Card.Body>
                <Card.Title>Account Management</Card.Title>
                <Card.Text>
                  Managing social media accounts like Facebook, Instagram,
                  TikTok, and Pinterest.&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp;&nbsp; &nbsp;&nbsp; &nbsp;&nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp;&nbsp; &nbsp;&nbsp; &nbsp;&nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp;&nbsp; &nbsp;&nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/account'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_routine_img} />
              <Card.Body>
                <Card.Title>Routine Management</Card.Title>
                <Card.Text>
                  Routine Management is the process of creating, organizing, and
                  configuring routine tasks. &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/routine'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_facebook_page_img} />
              <Card.Body>
                <Card.Title>Page Management</Card.Title>
                <Card.Text>
                  Facebook Page Management is the process of creating and
                  managing your own Facebook Page.
                </Card.Text>
                <Button variant='primary' href='/facebook_page'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_facebook_group_img} />
              <Card.Body>
                <Card.Title>Facebook Group Management</Card.Title>
                <Card.Text>
                  Facebook Group Management is the process of creating, storing,
                  and joining groups on Facebook.
                </Card.Text>
                <Button variant='primary' href='/facebook_group'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          {/* <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_tiktok_img} />
              <Card.Body>
                <Card.Title>TikTok Management</Card.Title>
                <Card.Text>
                  Some quick example text to build on the card title and make up
                  the bulk of the card's content.&nbsp; &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/tiktok'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col> */}
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_content_img} />
              <Card.Body>
                <Card.Title>Content Management</Card.Title>
                <Card.Text>
                  Content Management is the process of creating original content
                  and organizing it by type or category. &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/content'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_clone_content_img} />
              <Card.Body>
                <Card.Title>Clone Content</Card.Title>
                <Card.Text>
                  Clone Content Management is the process of copying or
                  replicating content from social media platforms.
                </Card.Text>
                <Button variant='primary' href='/clone_content'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          <Col className='card-col' md={3}>
            <Card>
              <Card.Img variant='top' src={card_message_img} />
              <Card.Body>
                <Card.Title>Massage Management</Card.Title>
                <Card.Text>
                  Is the process of creating and managing messages for comments
                  or posts in social media. &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
                  &nbsp; &nbsp; &nbsp;
                </Card.Text>
                <Button variant='primary' href='/massage'>
                  Go somewhere
                </Button>
              </Card.Body>
            </Card>
          </Col>
          {/* <Card >
          <Card.Img variant='top' src={card_twitter_img} />
          <Card.Body>
            <Card.Title>Twitter Management</Card.Title>
            <Card.Text>
              Some quick example text to build on the card title and make up the
              bulk of the card's content.
            </Card.Text>
            <Button variant='primary' href='/facebook'>
              Go somewhere
            </Button>
          </Card.Body>
        </Card> */}
        </Row>
      </div>
    </>
  )
}
