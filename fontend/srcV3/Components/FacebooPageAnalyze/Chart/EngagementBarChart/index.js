import React, { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import UseToken from '@utils/Token'
import EngagementBarChartService from '@services/engagementBarChartService'

const engagementBarChartService = new EngagementBarChartService()
let token
let data = []

export default function EngagementBarChart({}) {
  const [isLoading, setIsLoading] = useState(true)
  const { getToken } = UseToken()
  const getData = async () => {
    const res = await engagementBarChartService.getData(token)
    data = res
    setIsLoading(false)
  }
  useEffect(async () => {
    token = getToken()
    getData()
  }, [])
  return (
    <div style={{ width: '100%', height: 300 }}>
      {!isLoading ? (
        <ResponsiveContainer>
          <ComposedChart
            width={500}
            height={400}
            data={data}
            margin={{
              top: 20,
              right: 20,
              bottom: 20,
              left: 20,
            }}>
            <CartesianGrid stroke='#f5f5f5' />
            <XAxis dataKey='Name' scale='band' />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey='PostAndShare' barSize={20} fill='#413ea0' />
            <Bar dataKey='LikeAvg' barSize={20} fill='#82ca9d' />
            <Area
              type='monotone'
              dataKey='ShareAvg'
              fill='#8884d8'
              stroke='#8884d8'
            />
            <Line type='monotone' dataKey='CommentAvg' stroke='#ff7300' />
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        <></>
      )}
    </div>
  )
}
