import { useApp } from '../context/AppContext.jsx'

const ROLE_ABBR = ['TOP', 'JGL', 'MID', 'ADC', 'SUP']
const ROLE_ICONS = ['⚔️', '🌿', '🔮', '🏹', '🛡️']

function DraftSlot({ team, index, champion, isSelected }) {
  const { selectSlot, clearSlot } = useApp()
  const isAlly = team === 'ally'
  const selectedClass = isSelected ? (isAlly ? 'selected-ally' : 'selected-enemy') : ''

  return (
    <div
      className={`draft-slot ${team} ${selectedClass}`}
      onClick={() => selectSlot(team, index)}
    >
      <span className="slot-role-icon" title={ROLE_ABBR[index]}>
        {ROLE_ICONS[index]}
      </span>

      {champion ? (
        <>
          <img
            src={champion.imageUrl}
            alt={champion.name}
            className="slot-champ-img"
            onError={e => { e.target.src = 'https://ddragon.leagueoflegends.com/cdn/14.1.1/img/champion/Aatrox.png' }}
          />
          <span className="slot-champ-name">{champion.name}</span>
          <button
            className="slot-remove-btn"
            onClick={e => {
              e.stopPropagation()
              clearSlot(team, index)
            }}
            title="Retirer"
          >
            ✕
          </button>
        </>
      ) : (
        <>
          <span className="slot-empty-name">{ROLE_ABBR[index]}</span>
        </>
      )}
    </div>
  )
}

export default function DraftBoard() {
  const { draft, selectedSlot, clearDraft } = useApp()
  const { allies, enemies } = draft

  return (
    <div className="draft-board">
      <div className="draft-board-header">
        <div className="draft-team-label ally">Équipe Alliée</div>
        <div className="draft-team-label enemy">Équipe Ennemie</div>
      </div>

      <div className="draft-slots">
        <div className="draft-slot-column ally">
          {allies.map((champ, i) => (
            <DraftSlot
              key={i}
              team="ally"
              index={i}
              champion={champ}
              isSelected={selectedSlot?.team === 'ally' && selectedSlot?.index === i}
            />
          ))}
        </div>
        <div className="draft-slot-column enemy">
          {enemies.map((champ, i) => (
            <DraftSlot
              key={i}
              team="enemy"
              index={i}
              champion={champ}
              isSelected={selectedSlot?.team === 'enemy' && selectedSlot?.index === i}
            />
          ))}
        </div>
      </div>

      {selectedSlot && (
        <div className="select-slot-hint">
          Slot sélectionné : {selectedSlot.team === 'ally' ? 'Allié' : 'Ennemi'} — {ROLE_ABBR[selectedSlot.index]} · Cliquez un champion pour le placer
        </div>
      )}

      <div className="draft-actions">
        <button className="btn-clear-draft" onClick={clearDraft}>
          Effacer le draft
        </button>
      </div>
    </div>
  )
}
