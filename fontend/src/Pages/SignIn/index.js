import { Button, InputGroup, FormControl, Form } from 'react-bootstrap'
import { useState, useEffect } from 'react'
import './index.css'
import logo from '@images/logo.png'
import background from '@images/background.jpg'
import UseToast from '@utils/Toast'
import UserService from '@services/userService'

const userService = new UserService()

export default function SignIn({ setToken }) {
  const { errorNotify, successNotify } = UseToast()
  const [password, setPassword] = useState()
  const [userName, setUserName] = useState()
  useEffect(() => {}, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await userService.login({ userName, password }).catch((err) => {
      errorNotify('กรุณาติดต่อผู้ดูแลระบบ')
    })
    if (res?.token) {
      setToken(res)
      successNotify('เข้าสู่ระบบสำเร็จ')
    } else {
      errorNotify(res?.message)
    }
  }

  return (
    <div
      className='login-wrapper'
      style={{ backgroundImage: `url(${background})` }}>
      <div className='login-container'>
        <img src={logo} className='rtaf-logo' />
        <h2>เข้าสู่ระบบ</h2>
        <Form onSubmit={handleSubmit}>
          <InputGroup className='mb-3'>
            <FormControl
              required
              aria-describedby='basic-addon2'
              className='username-input'
              id='username'
              autoComplete='username'
              onChange={(e) => setUserName(e.target.value)}
            />
            <InputGroup.Text id='basic-addon2'>@xxxx.xxx</InputGroup.Text>
          </InputGroup>
          <InputGroup className='mb-3'>
            <Form.Control
              required
              type='password'
              autoComplete='new-password'
              onChange={(e) => setPassword(e.target.value)}
            />
          </InputGroup>
          <div className='btn-submit-login'>
            <Button variant='outline-primary' size='md' type='submit'>
              ตกลง
            </Button>
          </div>
        </Form>
      </div>
    </div>
  )
}
