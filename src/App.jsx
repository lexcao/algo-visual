import React from 'react'
import { BrowserRouter, Redirect, Route, Switch } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Shell, { Missing } from './components/Shell'
import BinarySearch from './binary-search/index'
import AstarPage from './pages/AstarPage'
import BstPage from './pages/BstPage'
import BubblePage from './pages/BubblePage'
import DijkstraPage from './pages/DijkstraPage'
import GridPage from './pages/GridPage'
import QuickPage from './pages/QuickPage'
import TwoPointersPage from './pages/TwoPointersPage'
import WindowPage from './pages/WindowPage'

export default function App () {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Switch>
          <Route exact path="/">
            <Redirect to="/binary-search"/>
          </Route>
          <Route path="/binary-search">
            <BinarySearch/>
          </Route>
          <Route exact path="/sorting/bubble-sort">
            <Shell>
              <BubblePage/>
            </Shell>
          </Route>
          <Route exact path="/sorting/quick-sort">
            <Shell>
              <QuickPage/>
            </Shell>
          </Route>
          <Route exact path="/graph/grid-search">
            <Shell>
              <GridPage/>
            </Shell>
          </Route>
          <Route exact path="/graph/dijkstra">
            <Shell>
              <DijkstraPage/>
            </Shell>
          </Route>
          <Route exact path="/graph/astar">
            <Shell>
              <AstarPage/>
            </Shell>
          </Route>
          <Route exact path="/tree/bst">
            <Shell>
              <BstPage/>
            </Shell>
          </Route>
          <Route exact path="/two-pointers">
            <Shell>
              <TwoPointersPage/>
            </Shell>
          </Route>
          <Route exact path="/sliding-window">
            <Shell>
              <WindowPage/>
            </Shell>
          </Route>
          <Route>
            <Shell>
              <Missing/>
            </Shell>
          </Route>
        </Switch>
      </BrowserRouter>
    </MotionConfig>
  )
}
