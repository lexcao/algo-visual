import React from 'react'
import { Link } from 'react-router-dom'
import catalog from '../seo/catalog.json'
import data from './data/index'
import NumsRow from './component/NumsRow'

const indexRoute = catalog.routes.find(route => route.id === 'index')
const variants = catalog.routes.filter(route => route.family === 'binary-search' && route.id !== 'index')
const others = catalog.routes.filter(route => route.family && route.family !== 'binary-search')

export default function IndexPage () {
  const sample = data[0]
  return (
    <article>
      <h1>
        <span className="h1-zh">{indexRoute.labelZh}</span>
      </h1>
      <p className="lede">{indexRoute.introZh}</p>

      <figure className="notation">
        <NumsRow nums={sample.nums} l={0} h={sample.nums.length - 1} m={4} t={7} readonly/>
      </figure>
      <p className="status">中点是 4，比目标 7 小。下一步丢掉左半。</p>
      <div className="controls-bar">
        <Link className="btn btn-primary" to="/binary-search/sorted-array">开始</Link>
      </div>

      <h2 className="section-title" id="variants">四个变体</h2>
      <ul className="variant-index">
        {variants.map(route => {
          const variant = data.find(item => item.id === route.id)
          return (
            <li key={route.id}>
              <Link to={route.path}>
                <span className="v-name">
                  <span className="v-zh">{route.labelZh}</span>
                </span>
                <span className="seq">{variant.nums.join(' ')}</span>
                <svg className="go" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </Link>
            </li>
          )
        })}
      </ul>

      <h2 className="section-title" id="algorithms">其他算法</h2>
      <ul className="variant-index">
        {others.map(item => (
          <li key={item.id}>
            <Link to={item.path}>
              <span className="v-name">
                <span className="v-zh">{item.labelZh}</span>
              </span>
              <span className="seq">{item.preview}</span>
              <svg className="go" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  )
}
