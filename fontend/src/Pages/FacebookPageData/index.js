import './index.css'
import { useEffect, useState } from 'react'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
  numberFilter,
} from 'react-bootstrap-table2-filter'
import { CSVLink } from 'react-csv'
import FacebookPageService from '@services/facebookPageService'
import FacebookPageLikeService from '@services/facebookPageLikeService'
import FacebookPageCreateModal from '@components/Facebook/FacebookPageCreateModal'
import FacebookPageEditModal from '@components/Facebook/FacebookPageEditModal'
import FacebookPageLikeEditModal from '@components/Facebook/FacebookPageLikeEditModal'
import UseToken from '@utils/Token'
import UseContent from '@utils/Content'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faL, faPlus } from '@fortawesome/free-solid-svg-icons'
import FacebookService from '@services/facebookService'

const facebookService = new FacebookService()
const facebookPageService = new FacebookPageService()
const facebookPageLikeService = new FacebookPageLikeService()

let token
let dataExport = []
export default function FacebookPageData() {
  const { getToken } = UseToken()
  const { getTypeLabel, typeJson } = UseContent()
  const [count, setCount] = useState()
  const [totalLike, setTotalLike] = useState()
  const [totalFollower, setTotalFollower] = useState()
  const [pageActive, setPageActive] = useState(true)
  const [pageLikeActive, setPageLikeActive] = useState(false)
  const [pages, setPages] = useState([])
  const [pageLikes, setPageLikes] = useState([])
  const [pageChange, setPageChange] = useState()
  const [pageLikeChange, setPageLikeChange] = useState()
  const [accounts, setAccounts] = useState([])
  const [showAddPageModal, setShowAddPageModal] = useState(false)
  const [showEditPageModal, setShowEditPageModal] = useState(false)
  const [showEditPageLikeModal, setShowEditPageLikeModal] = useState(false)
  const [owner, setOwner] = useState('สายฟ้า')

  useEffect(() => {
    token = getToken()
    getFacebookPage()
    getAccount()
    getFacebookPageLike()
  }, [])

  const getFacebookPage = async () => {
    const res = await facebookPageService.getFacebookPage(token)
    setPages(res)
    setCount(res.length)
  }

  const getFacebookPageLike = async () => {
    const res = await facebookPageLikeService.getFacebookPageLike(token)
    setPageLikes(res)
    setCount(res.length)
    dataExport = res
  }

  const getAccount = async () => {
    const res = await facebookService.getAccounts(token)
    setAccounts(res)
  }

  const rowEvents = {
    onClick: (e, row, rowIndex) => {
      handlePageEditmModalShow({ ...row })
    },
  }

  const rowEventPageLike = {
    onClick: (e, row, rowIndex) => {
      handlePageLikeEditmModalShow({ ...row })
    },
  }

  function handlePageEditmModalShow(data) {
    setPageChange(data)
    setShowEditPageModal(true)
  }

  function handlePageLikeEditmModalShow(data) {
    setPageLikeChange(data)
    setShowEditPageLikeModal(true)
  }

  const rowClasses = (row) => {
    let classes = row.isInvalid ? 'invalid-account' : ''
    return classes
  }

  const afterFilter = (newResult) => {
    setCount(newResult.length)
    dataExport = newResult
    if (pageLikeActive) {
      const sumFollower = newResult.reduce(
        (accumulator, currentValue) =>
          accumulator + parseInt(currentValue.follower),
        0,
      )
      const sumLike = newResult.reduce(
        (accumulator, currentValue) =>
          accumulator + parseInt(currentValue.likes),
        0,
      )

      setTotalLike(new Intl.NumberFormat().format(sumLike))
      setTotalFollower(new Intl.NumberFormat().format(sumFollower))
    }
  }
  const handleOnExport = () => {
    document.getElementById('requesExportFile').click()
  }
  const requestheaders = [
    { label: 'เพจ', key: 'name' },
    { label: 'ประเภท', key: 'type' },
    { label: 'ยอดติดตาม', key: 'follower' },
    { label: 'แพลตฟอร์ม', key: 'platform' },
    { label: 'รายละเอียด ', key: 'detail' },
    { label: 'link ', key: 'link' },
  ]
  const columns = [
    {
      dataField: 'index',
      headerClasses: 'index',
      text: '#',
      sort: true,
      formatter: (cell, row, rowIndex) => {
        return rowIndex + 1
      },
    },
    {
      dataField: 'active',
      headerClasses: 'active',
      text: 'สถานะ',
      filter: selectFilter({
        options: { true: 'เปิด', false: 'ปิด' },
        defaultValue: 'true',
      }),
      formatter: (cell) => {
        return cell ? 'เปิด' : 'ปิด'
      },
    },
    {
      dataField: 'name',
      headerClasses: 'name',
      text: 'ชื่อเพจ',
      filter: textFilter({}),
    },
    {
      dataField: 'type',
      headerClasses: 'type',
      text: 'ประเภท',
      filter: selectFilter({ options: typeJson }),
      formatter: (cell) => {
        return getTypeLabel(cell)
      },
    },
    {
      dataField: 'account',
      headerClasses: 'accountShare',
      text: 'บัญชีขยายผล',
      formatter: (account) => {
        return account[0] ? account[0]?.fullName : '-'
      },
      filter: textFilter({}),
    },
    {
      dataField: 'createdAt',
      headerClasses: 'createdAt',
      text: 'สร้างเมื่อ',
      sort: true,
      formatter: (cell) => {
        const d = new Date(cell)
        return cell
          ? d.toLocaleDateString('th-TH', {
              day: 'numeric',
              month: 'short',
              year: '2-digit',
            })
          : '-'
      },
    },
    // {
    //   dataField: 'link',
    //   headerClasses: 'link',
    //   text: 'ลิ้งค์ เพจ',
    //   filter: textFilter({}),
    // },
  ]

  const columnPageLikes = [
    {
      dataField: 'index',
      headerClasses: 'index',
      text: '#',
      sort: true,
      formatter: (cell, row, rowIndex) => {
        return rowIndex + 1
      },
    },
    {
      dataField: 'isOwner',
      headerClasses: 'isOwner',
      text: 'จัดตั้ง',
      filter: selectFilter({
        options: { true: 'ใช่', false: 'ไม่ใช่' },
        defaultValue: 'true',
      }),
      formatter: (cell) => {
        return cell ? 'ใช่' : 'ไม่ใช่'
      },
    },
    {
      dataField: 'name',
      headerClasses: 'name',
      text: 'ชื่อเพจ',
      filter: textFilter({}),
    },
    {
      dataField: 'type',
      headerClasses: 'type',
      text: 'ประเภท',
      filter: selectFilter({
        options: { IRC: 'IRC', DCM: 'DCM' },
        // defaultValue: 'DCM',
      }),
    },
    {
      dataField: 'follower',
      headerClasses: 'follower',
      text: 'ยอดติดตาม',
      filter: numberFilter({}),
      sort: true,
      formatter: (cell) => {
        return new Intl.NumberFormat().format(cell)
      },
    },
    {
      dataField: 'detail',
      headerClasses: 'detail',
      text: 'รายละเอียด',
      filter: textFilter({}),
    },
    {
      dataField: 'platform',
      headerClasses: 'platform',
      text: 'แพลตฟอร์ม',
      filter: textFilter({}),
      sort: true,
      filter: selectFilter({
        // defaultValue: 'Facebook',
        options: {
          Facebook: 'Facebook',
          TikTok: 'TikTok',
          X: 'X',
          Youtube: 'Youtube',
          IG: 'IG',
          Pinterest: 'Pinterest',
        },
      }),
    },
    {
      dataField: 'owner',
      headerClasses: 'owner',
      text: 'ทีมรับผิดชอบ',
      filter: textFilter({}),
      sort: true,
      filter: selectFilter({
        options: {
          สายฟ้า: 'สายฟ้า',
          สามัคคี: 'สามัคคี',
          สีมา: 'สีมา',
          ไซเบอร์: 'ไซเบอร์',
        },
        defaultValue: 'สายฟ้า',
      }),
      formatter: (cell) => {
        setOwner(cell)
        return cell
      },
    },
    // {
    //   dataField: 'link',
    //   headerClasses: 'link',
    //   text: 'ลิ้งค์ เพจ',
    //   className: 'link',
    //   filter: textFilter({}),
    // },
  ]

  function handlePageTabClick() {
    setPageActive(true)
    setPageLikeActive(false)
  }

  function handlePageLikeTabClick() {
    setPageActive(false)
    setPageLikeActive(true)
  }

  const handleOnPageLikeUpdate = async (ownerpar) => {
    const res = await facebookPageLikeService.updateFollower(token, ownerpar)
    setPageLikes(res)
  }

  return (
    <>
      <FacebookPageCreateModal
        token={token}
        showAddPageModal={showAddPageModal}
        setShowAddPageModal={setShowAddPageModal}
        getFacebookPage={getFacebookPage}
        accounts={accounts}
      />
      <FacebookPageEditModal
        token={token}
        showEditPageModal={showEditPageModal}
        setShowEditPageModal={setShowEditPageModal}
        getFacebookPage={getFacebookPage}
        accounts={accounts}
        pageChange={pageChange}
      />
      <FacebookPageLikeEditModal
        token={token}
        showEditPageLikeModal={showEditPageLikeModal}
        setShowEditPageLikeModal={setShowEditPageLikeModal}
        getFacebookPageLike={getFacebookPageLike}
        pageLikeChange={pageLikeChange}
      />
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Facebook Pages
        </Breadcrumb.Item>
      </Breadcrumb>

      <div className='page-container'>
        <div className='page'>จำนวน: {count} สื่อ</div>
        {pageLikeActive ? (
          <>
            <div className='page'>ยอดติดตาม: {totalFollower} บัญชี</div>
            <div className='page'>ถูกใจ: {totalLike} บัญชี</div>
          </>
        ) : (
          <></>
        )}
        <>
          <div className='btn-action'>
            {pageActive && (
              <a
                className='btn btn-outline-success btn-sm'
                onClick={() => setShowAddPageModal(true)}>
                <FontAwesomeIcon icon={faPlus} /> เพิ่มเพจ
              </a>
            )}
            {pageLikeActive && (
              <>
                <a
                  className='btn btn-outline-success btn-sm'
                  onClick={() => handleOnPageLikeUpdate(owner)}>
                  Update ยอดติดตาม
                </a>
                <a
                  className='btn btn-outline-success btn-export btn-sm'
                  onClick={() => handleOnExport()}>
                  Export
                </a>
                <CSVLink
                  id='requesExportFile'
                  data={dataExport}
                  headers={requestheaders}
                  filename={`สรุปสื่อสร้างกระแส ${count}`}
                />
              </>
            )}
          </div>
        </>
      </div>
      {/* <p>
        จำนวน: {count} สื่อ ยอดติดตาม: {totalFollower} บัญชี
      </p> */}
      <Tabs>
        <TabList>
          <Tab key='page' onClick={() => handlePageTabClick()}>
            <span>เพจ</span>
          </Tab>
          {/* <Tab key='page-like' onClick={() => handlePageLikeTabClick()}>
            <span>สื่อสร้างกระแส</span>
          </Tab> */}
        </TabList>
        <TabPanel key='like'>
          <BootstrapTable
            rowEvents={rowEvents}
            rowClasses={rowClasses}
            striped
            hover
            bordered={false}
            keyField='id'
            data={pages}
            columns={columns}
            filter={filterFactory({ afterFilter })}
            noDataIndication='-----ไม่พบข้อมูล-----'
            bootstrap4
            classes='facebook-accoun-table table-dark'
          />
        </TabPanel>
        {/* <TabPanel key='page-like'>
          <BootstrapTable
            rowEvents={rowEventPageLike}
            rowClasses={rowClasses}
            striped
            hover
            bordered={false}
            keyField='id'
            data={pageLikes}
            columns={columnPageLikes}
            filter={filterFactory({ afterFilter })}
            noDataIndication='-----ไม่พบข้อมูล-----'
            bootstrap4
            classes='facebook-accoun-table table-dark'
          />
        </TabPanel> */}
      </Tabs>
    </>
  )
}
