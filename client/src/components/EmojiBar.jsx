const EMOJIS = ['🔥', '😂', '🎉', '😮', '😱', '👏', '💡', '😍', '🤔', '😎']

export default function EmojiBar({ onReaction, disabled = false }) {
  return (
    <div className="emoji-bar" aria-label="Reações rápidas">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          className="emoji-bar__btn"
          onClick={() => onReaction?.(emoji)}
          disabled={disabled}
          aria-label={`Reagir com ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}
