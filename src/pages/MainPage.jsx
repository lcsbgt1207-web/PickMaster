import Header from '../components/Header.jsx'
import DraftBoard from '../components/DraftBoard.jsx'
import ChampionGrid from '../components/ChampionGrid.jsx'
import AnalysisPanel from '../components/AnalysisPanel.jsx'

export default function MainPage() {
  return (
    <div className="app-container">
      <Header />
      <div className="page-content" style={{ padding: '20px', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
        <div className="main-layout">
          <div className="main-left">
            <DraftBoard />
          </div>
          <div className="main-right">
            <ChampionGrid />
            <AnalysisPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
