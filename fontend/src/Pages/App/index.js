import './index.css'
import { ToastContainer } from 'react-toastify'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import UseToken from '@utils/Token'
import Header from '@components/Header'
import UserManage from '@pages/UserManage'
import FacebookPageDataAnalytic from '@pages/FacebookPageDataAnalytic'
import FacebookPageData from '@pages/FacebookPageData'
import FacebookManage from '@pages/FacebookManage'
import FacebookGroupManage from '@pages/FacebookGroupManage'
import ContentManage from '@pages/ContentManage'
import CloneContentManage from '@pages/CloneContentManage'
import FacebookActions from '@pages/FacebookActions'
import FacebookAction from '@pages/FacebookAction'
import TikTokManage from '@pages/TikTokManage'
import MassageManage from '@pages/MassageManage'
import RoutineManage from '@pages/RoutineManage'
import Dashboard from '@pages/Dashboard'
import SignIn from '@pages/SignIn'
import { useEffect, useState } from 'react'

function App() {
  const { token, setToken, getUser, forceLogout } = UseToken()
  const [userToken, setUserToken] = useState()
  useEffect(() => {
    setUserToken(getUser())
  }, [])
  useEffect(() => {
    setUserToken(getUser())
  }, [token])

  return (
    <div className='app'>
      <ToastContainer
        position='top-right'
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      {!userToken ? (
        <SignIn setToken={setToken} />
      ) : (
        <>
          <header className='app-header'>
            <Header forceLogout={forceLogout} />
          </header>
          <div className='app-body'>
            <BrowserRouter>
              <Routes>
                <Route exact path='/' element={<Dashboard />} />
                <Route exact path='dashboard' element={<Dashboard />}></Route>
                <Route exact path='/system/users' element={<UserManage />} />
                <Route exact path='/account' element={<FacebookManage />} />
                <Route exact path='/content' element={<ContentManage />} />
                <Route exact path='/massage' element={<MassageManage />} />
                <Route exact path='/routine' element={<RoutineManage />} />
                <Route
                  exact
                  path='/clone_content'
                  element={<CloneContentManage />}
                />
                <Route
                  exact
                  path='/facebook_page_analytic'
                  element={<FacebookPageDataAnalytic />}
                />
                <Route
                  exact
                  path='/facebook_page'
                  element={<FacebookPageData />}
                />
                <Route
                  exact
                  path='/facebook_group'
                  element={<FacebookGroupManage />}
                />
                <Route
                  exact
                  path='/facebook/actions'
                  element={<FacebookActions />}
                />
                <Route
                  exact
                  path='/facebook/action/:id'
                  element={<FacebookAction />}
                />
                <Route exact path='/tiktok' element={<TikTokManage />} />
              </Routes>
            </BrowserRouter>
          </div>
        </>
      )}
    </div>
  )
}

export default App
