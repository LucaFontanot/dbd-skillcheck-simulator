/** Readable name for a KeyboardEvent.code: "KeyE" becomes "E", "ShiftLeft" becomes "Left Shift". */
export function keyName (code) {
  return code
    .replace(/^(Key|Digit)(?=.$)/, '')
    .replace(/^(Shift|Control|Alt|Meta)(Left|Right)$/, '$2 $1')
    .replace(/^(Arrow)(\w+)$/, '$2 arrow')
    .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
}
