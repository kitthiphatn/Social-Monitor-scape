import './index.css'
import { useEffect, useState } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import EngagementBarChart from '@components/FacebooPageAnalyze/Chart/EngagementBarChart'
import FacebookPageDataTable from '@components/Facebook/FacebookPageDataTable'
import FacebookPageService from '@services/facebookPageService'
import UseToken from '@utils/Token'

const facebookPageService = new FacebookPageService()
let token
export default function FacebookPageData() {
  const { getToken } = UseToken()
  const [pages, setPages] = useState([])

  useEffect(() => {
    token = getToken()
    getFacebookPage()
  }, [])

  const getFacebookPage = async () => {
    const res = await facebookPageService.getFacebookPage(token)
    setPages(res)
  }
  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Facebook Page Analytics
        </Breadcrumb.Item>
      </Breadcrumb>
      <EngagementBarChart />
      <div className='page'>
        <Tabs className='page-manage-react-tabs'>
          <TabList>
            {pages.map((page) => (
              <Tab key={page.shortName}>
                <span>{page.name}</span>
              </Tab>
            ))}
          </TabList>
          {pages.map((page) => (
            <TabPanel key={page.shortName}>
              <FacebookPageDataTable page={page} />
            </TabPanel>
          ))}
        </Tabs>
      </div>
    </>
  )
}
