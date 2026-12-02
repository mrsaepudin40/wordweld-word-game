// WORDWELD — feedback.js
// One job: the words the game says to the player — the one-line
// message under the answer slots. Every guess, hint and lost rivet
// answers here in plain words, never in colour alone.

export function setFeedback(state, text, color) {
  state.feedback = { text, color: color || '#9fb0c3', until: state.time + 4 };
}

export function feedbackText(state) {
  if (!state.feedback) return { text: '', color: '#9fb0c3' };
  return state.feedback;
}
