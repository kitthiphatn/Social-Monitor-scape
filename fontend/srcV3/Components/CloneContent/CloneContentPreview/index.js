import './index.css'
import React, { useState, useEffect } from 'react'
import ContentService from '@services/contentService'

const contentService = new ContentService()
const publicUrl = 'http://127.0.0.1:8086'

export default function CloneContentPreview({ token, type, src }) {
  const [contentData, setContentData] = useState()
  useEffect(() => {
    if (type === 'img' || type === 'album') {
      gitContentData()
    }
  }, [])

  const gitContentData = async () => {
    const res = await contentService.GetContentDataByPath(token, src)
    setContentData(res)
  }
  return (
    <>
      {(type === 'video' || type === 'reel') && (
        <div className='content-preview-container'>
          <video width='400' controls autoPlay={false}>
            <source src={`${publicUrl}${src.replace(/public/i, '')}`} />
          </video>
        </div>
      )}
      {(type === 'img' || type === 'album') && (
        <div className='content-preview-container'>
          <img
            className='content-preview'
            src={`data:image/jpeg;base64,${contentData}`}
          />
        </div>
      )}
    </>
  )
}
