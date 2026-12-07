import { useState } from 'react'
import { Dialog } from '@/app/components/Dialog'
import { Icon } from '@/app/components/Icon'
import { useLanguage } from '@/app/i18n/language-provider'
import type { Participant } from '@/app/types/room'
import { ParticipantRow } from './ParticipantRow'

interface ParticipantsPanelProps {
  users: Participant[]
  viewerId: string
  isHost: boolean
  revealed: boolean
  disabled: boolean
  onKick: (participantId: string) => void
  onReveal: () => void
  onReset: () => void
  onBecomeHost: () => void
  onRemoveHost: () => void
}

export function ParticipantsPanel({
  users, viewerId, isHost, revealed, disabled, onKick, onReveal, onReset, onBecomeHost, onRemoveHost,
}: ParticipantsPanelProps) {
  const { t } = useLanguage()
  const [kickId, setKickId] = useState<string | null>(null)
  const kickTarget = isHost && kickId ? users.find(({ id }) => id === kickId) : undefined
  const votes = users.filter((user) => user.hasVoted).length
  const progress = t('room.progress', { voted: votes, total: users.length })

  return (
    <aside className="panel people-panel" aria-labelledby="people-heading">
      <div className="people-heading">
        <Icon name="users" size={21} />
        <h2 id="people-heading">{t('room.participants')}</h2>
        <span className="people-count mono" aria-hidden="true">{users.length}</span>
      </div>
      <div className="round-progress">
        <p aria-live="polite">{progress}</p>
        <progress aria-label={progress} max={Math.max(1, users.length)} value={votes} />
      </div>
      <ul className="participant-list">
        {users.map((user) => (
          <ParticipantRow
            key={user.id}
            user={user}
            current={user.id === viewerId}
            revealed={revealed}
            disabled={disabled}
            onRequestKick={isHost && user.id !== viewerId ? setKickId : undefined}
          />
        ))}
      </ul>
      {kickTarget && (
        <Dialog title={t('room.kickParticipant')} onClose={() => setKickId(null)}>
          <p className="room-dialog-copy">{t('room.kickParticipantDescription', { name: kickTarget.name })}</p>
          <div className="room-dialog-actions">
            <button className="button button-outline" type="button" onClick={() => setKickId(null)}>
              {t('common.cancel')}
            </button>
            <button
              className="button button-primary"
              type="button"
              disabled={disabled}
              onClick={() => {
                onKick(kickTarget.id)
                setKickId(null)
              }}
            >
              <Icon name="userRemove" size={16} />
              {t('common.remove')}
            </button>
          </div>
        </Dialog>
      )}
      <div className="host-controls">
        {isHost && (
          <button
            className="button button-primary"
            type="button"
            onClick={revealed ? onReset : onReveal}
            disabled={disabled || (!revealed && !votes)}
          >
            <Icon name={revealed ? 'reset' : 'eye'} size={19} />
            {revealed ? t('room.nextRound') : t('room.revealVotes')}
          </button>
        )}
        <button
          className={isHost ? 'button button-quiet' : 'button button-outline'}
          type="button"
          onClick={isHost ? onRemoveHost : onBecomeHost}
          disabled={disabled}
        >
          {isHost ? t('room.removeHostStatus') : t('room.becomeHost')}
        </button>
      </div>
    </aside>
  )
}
