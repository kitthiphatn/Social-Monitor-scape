import './index.css'
import { useEffect, useState } from 'react'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import FacebookPageService from '@services/facebookPageService'
import UseToken from '@utils/Token'
import UseContent from '@utils/Content'
import ContentEditModal from '@components/Content/ContentEditModal'
const facebookPageService = new FacebookPageService()
let token
export default function ContentTable({
  content,
  setContent,
  contentOrg,
  listContent,
}) {
  const { getToken } = UseToken()
  const { maptypes, getTypeLabel } = UseContent()
  const [count, setCount] = useState(0)
  const [showEditModal, setShowEditModal] = useState(false)
  const [dataChange, setAccountChange] = useState()
  const [pages, setPages] = useState([])
  function handleUserEditmModalShow(user) {
    setAccountChange(user)
    setShowEditModal(true)
  }
  const getFacebookPage = async () => {
    const res = await facebookPageService.getFacebookPage(token)
    setPages(res.filter((page) => page.active))
  }
  useEffect(() => {
    token = getToken()
    getFacebookPage()
  }, [])

  const filterFacebookPage = async (pageName) => {
    let contentTemp = []
    if (pageName === '-') {
      setContent(contentOrg)
    } else {
      contentTemp = contentOrg.filter((content) =>
        content.pagePost.includes(pageName),
      )
      setContent(contentTemp)
    }
  }

  const afterFilter = (newResult, newFilters) => {
    setCount(newResult.length)
  }
  const rowClasses = (row) => {
    let classes = row.isInvalid ? 'invalid-account' : ''
    return classes
  }
  const rowEvents = {
    onClick: (e, row, rowIndex) => {
      handleUserEditmModalShow({ ...row })
    },
  }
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
      dataField: 'contentType',
      headerClasses: 'contentType',
      text: 'ประเภท',
      filter: selectFilter({
        options: {
          img: 'รูป',
          video: 'วีดีโอ',
          reel: 'Reels',
          album: 'อัลบั้ม',
        },
      }),
      formatter: (cell) => {
        switch (cell) {
          case 'img':
            return 'รูป'
          case 'video':
            return 'วีดีโอ'
          case 'album':
            return 'อัลบั้ม'
          case 'reel':
            return 'reel'
          default:
            return '-'
        }
      },
    },
    {
      dataField: 'isReuse',
      headerClasses: 'isReuse',
      text: 'ใช้งานซ้ำ',
      filter: selectFilter({
        options: { true: 'ใช่', false: 'ไม่ใช่' },
      }),
      formatter: (cell) => {
        if (cell) {
          return 'ใช่'
        } else {
          return 'ไม่ใช่'
        }
      },
    },
    {
      dataField: 'name',
      headerClasses: 'name',
      text: 'ชื่อ',
      filter: textFilter({}),
      formatter: (cell) => {
        return <div className='msg-table-content'>{cell}</div>
      },
    },
    {
      dataField: 'msg',
      headerClasses: 'msg',
      text: 'ข้อความ',
      filter: textFilter({}),
      formatter: (cell) => {
        return <div className='msg-table-content'>{cell}</div>
      },
    },
    {
      dataField: 'type',
      headerClasses: 'type',
      text: 'ชนิด',
      filter: selectFilter({
        options: maptypes,
      }),
      formatter: (cell) => {
        return getTypeLabel(cell)
      },
    },
    {
      dataField: 'tags',
      headerClasses: 'tags',
      text: 'Tags',
      filter: textFilter({}),
    },
  ]
  return (
    <>
      <ContentEditModal
        token={token}
        content={content}
        dataChange={dataChange}
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        listContent={listContent}
      />
      จำนวน: {new Intl.NumberFormat().format(count)} คอนเทนต์
      <select
        class='form-select'
        onChange={(e) => filterFacebookPage(e.target.value)}>
        <option value='-' selected>
          -
        </option>
        {pages.map((page) => (
          <option value={page.name}>{page.name}</option>
        ))}
      </select>
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={content}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
      />
    </>
  )
}
